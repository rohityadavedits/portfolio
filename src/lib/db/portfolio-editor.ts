import { assertCloudinaryVideoUrl } from "../cloudinary-video";
import { ObjectId } from "mongodb";
import { getMongoConnection } from "./mongo";
import { portfolioCollections } from "./portfolio-collections";
import { portfolioContentId, type ImageKitAsset, type PortfolioContent, type PortfolioProject } from "./portfolio-models";
import { portfolioEditorSchema, type PortfolioEditorData } from "./portfolio-editor-model";

export class PortfolioConflict extends Error {}

export async function readPortfolioEditor() {
  const { db } = await getMongoConnection();
  const { content, projects } = portfolioCollections(db);
  const page = await content.findOne({ _id: portfolioContentId });
  if (!page) return null;
  const items = await projects.find().sort({ sortOrder: 1, _id: 1 }).toArray();

  return portfolioEditorSchema.parse({
    revision: page.updatedAt.toISOString(),
    content: { hero: page.hero, resume: page.resume, work: page.work, about: page.about, experience: page.experience, education: page.education, toolkit: page.toolkit, contact: page.contact },
    projects: items.map(({ _id, title, category, description, contribution, media, cover, breakdown, isVertical, isPublished }) => ({
      id: _id.toHexString(), title, category, description, contribution, media, cover, breakdown, isVertical, isPublished,
    })),
  });
}

function assertDeliveryUrls({ content, projects }: PortfolioEditorData) {
  for (const { media } of projects) {
    if (media.type === "video" && "provider" in media.asset) assertCloudinaryVideoUrl(media.asset);
  }

  const assets = [
    content.hero.background, content.resume.file, content.about.portrait,
    ...content.toolkit.items.map(({ icon }) => icon),
    ...content.contact.socialLinks.map(({ preview }) => preview),
    ...projects.flatMap(({ media, cover, breakdown }) => ["provider" in media.asset ? media.asset.original : media.asset, cover, breakdown?.before, breakdown?.after]),
  ].filter((asset): asset is ImageKitAsset => Boolean(asset && "fileId" in asset));
  if (assets.length === 0) return;

  const endpoint = new URL(process.env.IMAGEKIT_URL_ENDPOINT || "");
  const prefix = endpoint.pathname.replace(/\/$/, "") + "/";
  for (const asset of assets) {
    const url = new URL(asset.url);
    if (url.origin !== endpoint.origin || !url.pathname.startsWith(prefix) || url.username || url.password) {
      throw new Error("Invalid ImageKit delivery URL.");
    }
  }
}

export async function savePortfolioEditor(draft: PortfolioEditorData): Promise<PortfolioEditorData> {
  assertDeliveryUrls(draft);
  const { client, db } = await getMongoConnection();
  const { content, projects } = portfolioCollections(db);
  const revision = new Date(draft.revision);
  const now = new Date(Math.max(Date.now(), revision.getTime() + 1));
  const page: PortfolioContent = { _id: portfolioContentId, ...draft.content, updatedAt: now };

  return client.withSession((session) => session.withTransaction(async () => {
    const result = await content.replaceOne({ _id: portfolioContentId, updatedAt: revision }, page, { session });
    if (!result.matchedCount) throw new PortfolioConflict();

    const existing = await projects.find({}, { session, projection: { _id: 1, createdAt: 1 } }).toArray();
    const byId = new Map(existing.map((item) => [item._id.toHexString(), item]));
    const ids = draft.projects.flatMap(({ id }) => id ? [id] : []);
    if (new Set(ids).size !== existing.length || ids.length !== existing.length ||
        ids.some((id) => !byId.has(id))) throw new PortfolioConflict();

    const prepared = draft.projects.map(({ id, ...fields }, sortOrder) => {
      const prior = id ? byId.get(id) : undefined;
      const record: PortfolioProject = { ...fields, sortOrder, createdAt: prior?.createdAt ?? now, updatedAt: now };
      return { prior, _id: prior?._id ?? new ObjectId(), record, fields };
    });

    if (prepared.length) {
      await projects.bulkWrite(prepared.map(({ prior, _id, record }) => prior
        ? { replaceOne: { filter: { _id }, replacement: record } }
        : { insertOne: { document: { _id, ...record } } }), { session });
    }

    return {
      revision: now.toISOString(),
      content: draft.content,
      projects: prepared.map(({ _id, fields }) => ({ ...fields, id: _id.toHexString() })),
    };
  }));
}
