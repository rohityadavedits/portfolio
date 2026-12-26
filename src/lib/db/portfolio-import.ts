import { z } from "zod";
import { getMongoConnection } from "./mongo";
import { portfolioCollections } from "./portfolio-collections";
import { portfolioProjectSchema } from "./portfolio-models";
import { starterContent, starterProjects } from "../portfolio";

const listedFileSchema = z.object({
  type: z.string(),
  name: z.string(),
  fileId: z.string(),
  filePath: z.string(),
  url: z.url({ protocol: /^https$/ }),
  isPrivateFile: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export async function portfolioImportAvailable() {
  const { db } = await getMongoConnection();
  const { content, projects } = portfolioCollections(db);
  const [existingContent, existingProject] = await Promise.all([content.findOne(), projects.findOne()]);
  return !existingContent && !existingProject;
}

async function loadStarterProjects(now: Date) {
  const key = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.trim();
  if (!key || !urlEndpoint) throw new Error("Configure ImageKit in .env before importing.");

  const delivery = new URL(urlEndpoint);
  const pathPrefix = delivery.pathname.replace(/\/$/, "") + "/";
  const auth = "Basic " + Buffer.from(key + ":").toString("base64");
  const needed = new Set(starterProjects.map((project) => project.fileName));
  const files = new Map<string, z.infer<typeof listedFileSchema>>();
  const limit = 100;
  for (let skip = 0; files.size < needed.size; skip += limit) {
    const endpoint = new URL("https://api.imagekit.io/v1/files");
    endpoint.searchParams.set("type", "file");
    endpoint.searchParams.set("limit", String(limit));
    endpoint.searchParams.set("skip", String(skip));
    const response = await fetch(endpoint, {
      headers: { Authorization: auth, Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("ImageKit did not return the Media Library. Check the configured key.");

    const batch = z.array(z.unknown()).parse(await response.json());
    for (const entry of batch) {
      const result = listedFileSchema.safeParse(entry);
      if (!result.success) continue;
      const file = result.data;
      if (file.type !== "file" || !needed.has(file.name) || file.filePath !== "/" + file.name) continue;
      if (file.isPrivateFile || file.isPublished === false) continue;
      const url = new URL(file.url);
      if (url.origin !== delivery.origin || !url.pathname.startsWith(pathPrefix)) continue;
      files.set(file.name, file);
    }
    if (batch.length < limit) break;
  }

  const missing = starterProjects.filter(({ fileName }) => !files.has(fileName));
  if (missing.length) throw new Error(`ImageKit is missing ${missing.length} published starter video(s).`);

  return starterProjects.map(({ fileName, ...copy }, sortOrder) => {
    const { fileId, filePath, url, width, height } = files.get(fileName)!;
    return portfolioProjectSchema.parse({
      ...copy,
      media: { type: "video", asset: { fileId, filePath, url } },
      isVertical: width && height ? height > width : copy.isVertical ?? false,
      isPublished: true,
      sortOrder,
      createdAt: now,
      updatedAt: now,
    });
  });
}

export async function importStarterPortfolio() {
  if (!await portfolioImportAvailable()) return false;

  const now = new Date();
  const starter = starterContent(now);
  const starterWork = await loadStarterProjects(now);
  const { client, db } = await getMongoConnection();
  const { content, projects } = portfolioCollections(db);

  return client.withSession((session) => session.withTransaction(async () => {
    if (await content.findOne({}, { session }) || await projects.findOne({}, { session })) return false;
    await content.insertOne(starter, { session });
    await projects.insertMany(starterWork, { session });
    return true;
  }));
}
