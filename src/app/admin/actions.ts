"use server";

import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUploadAuthParams } from "@imagekit/next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth/server";
import { assertCloudinaryVideoUrl, cloudinaryCredentials } from "@/lib/cloudinary-video";
import { cloudinaryVideoAssetSchema, imageKitAssetSchema } from "@/lib/db/portfolio-models";
import { portfolioEditorSchema } from "@/lib/db/portfolio-editor-model";
import { PortfolioConflict, savePortfolioEditor } from "@/lib/db/portfolio-editor";
import { importStarterPortfolio } from "@/lib/db/portfolio-import";
import { mediaKinds, mediaMaxBytes, mediaRules } from "@/lib/media-settings";

const folder = "/rohit-portfolio/uploads";
const kindSchema = z.enum(mediaKinds);
const uploadInput = z.strictObject({
  kind: kindSchema,
  name: z.string().min(1).max(255),
  bytes: z.int().positive(),
});

async function hasAdminSession() {
  return Boolean(await getAdminSession(await headers()));
}

export async function importPortfolioAction() {
  if (!await hasAdminSession()) redirect("/admin");

  let outcome: "success" | "already-present" | "failed";
  try {
    outcome = await importStarterPortfolio() ? "success" : "already-present";
  } catch (error) {
    console.error("Portfolio import failed.", error instanceof Error ? error.name : "UnknownError");
    outcome = "failed";
  }
  redirect(`/admin?import=${outcome}`);
}

export async function savePortfolioAction(input: unknown) {
  if (!await hasAdminSession()) return { ok: false as const, error: "Sign in again before saving." };

  const parsed = portfolioEditorSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path.join(".");
    return { ok: false as const, error: field ? `Check ${field}: ${issue.message}` : "Check the portfolio fields before saving." };
  }

  try {
    const data = await savePortfolioEditor(parsed.data);
    return { ok: true as const, data };
  } catch (error) {
    if (error instanceof PortfolioConflict) {
      return { ok: false as const, error: "The portfolio changed in another session. Reload before saving again." };
    }
    console.error("Portfolio save failed.", error instanceof Error ? error.name : "UnknownError");
    return { ok: false as const, error: "The portfolio couldn’t be saved. Check the media links and try again." };
  }
}

export async function prepareUploadAction(input: unknown) {
  if (!await hasAdminSession()) return { ok: false as const, error: "Sign in again before uploading." };

  const parsed = uploadInput.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Choose a valid file." };

  const { kind, name, bytes } = parsed.data;
  const rule = mediaRules[kind];
  if (!rule.extensions.test(name) || bytes > mediaMaxBytes(kind)) {
    return { ok: false as const, error: `Choose a supported ${kind} under ${rule.maxMB} MB.` };
  }

  if (kind === "video") {
    try {
      const { cloud_name, api_key, api_secret } = cloudinaryCredentials();
      const fields = {
        timestamp: Math.floor(Date.now() / 1000).toString(),
        allowed_formats: "mp4",
        public_id: `rohit-portfolio/videos/admin-${randomUUID()}`,
        overwrite: "false",
      };
      return {
        ok: true as const,
        provider: "cloudinary" as const,
        url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud_name)}/video/upload`,
        fields: { ...fields, api_key, signature: cloudinary.utils.api_sign_request(fields, api_secret) },
      };
    } catch {
      return { ok: false as const, error: "Configure CLOUDINARY_URL in .env to upload videos." };
    }
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY?.trim();
  if (!privateKey || !publicKey || !process.env.IMAGEKIT_URL_ENDPOINT?.trim()) {
    return { ok: false as const, error: "Configure the ImageKit endpoint and API keys before uploading." };
  }

  const fileName = name.replace(/[^a-z0-9._-]/gi, "-");
  const auth = getUploadAuthParams({ privateKey, publicKey, expire: Math.floor(Date.now() / 1000) + 600 });
  return {
    ok: true as const,
    provider: "imagekit" as const,
    auth: { ...auth, publicKey },
    folder: `${folder}/${kind}`,
    fileName,
    checks: `"file.mime" IN ${JSON.stringify(rule.types)} AND "file.size" <= ${rule.maxMB * 1024 * 1024}`,
  };
}

const detailsSchema = imageKitAssetSchema.extend({
  name: z.string(),
  size: z.number(),
  width: z.number().optional(),
  height: z.number().optional(),
  isPrivateFile: z.boolean().optional(),
  isPublished: z.boolean().optional(),
}).strip();

export async function confirmUploadAction(fileId: string, kind: unknown) {
  if (!await hasAdminSession()) return { ok: false as const, error: "Sign in again before using the uploaded file." };
  const parsedKind = kindSchema.safeParse(kind);
  if (!parsedKind.success || parsedKind.data === "video" || typeof fileId !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(fileId)) {
    return { ok: false as const, error: "ImageKit returned an invalid file." };
  }

  try {
    const key = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
    if (!key) throw new Error("ImageKit key missing");
    const response = await fetch(`https://api.imagekit.io/v1/files/${fileId}/details`, {
      headers: { Authorization: "Basic " + Buffer.from(key + ":").toString("base64") },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("ImageKit file lookup failed");
    const file = detailsSchema.parse(await response.json());
    const rule = mediaRules[parsedKind.data];
    const delivery = new URL(process.env.IMAGEKIT_URL_ENDPOINT || "");
    const url = new URL(file.url);
    if (file.fileId !== fileId || file.isPrivateFile || file.isPublished === false ||
        !file.filePath.startsWith(`${folder}/${parsedKind.data}/`) || !rule.extensions.test(file.name) ||
        file.size > rule.maxMB * 1024 * 1024 || url.origin !== delivery.origin ||
        !url.pathname.startsWith(delivery.pathname.replace(/\/$/, "") + "/")) {
      return { ok: false as const, error: "The uploaded file did not pass the portfolio media checks." };
    }
    if (parsedKind.data === "image" && /\.svg$/i.test(file.name)) {
      url.searchParams.set("ik-sanitizeSvg", "true");
    }
    return {
      ok: true as const,
      asset: { fileId: file.fileId, filePath: file.filePath, url: url.toString() },
      isVertical: (file.height ?? 0) > (file.width ?? 0),
    };
  } catch {
    return { ok: false as const, error: "ImageKit couldn’t verify the upload. Check the API key’s Media Management permissions." };
  }
}

const cloudinaryDetails = z.object({
  asset_id: z.string().min(1),
  public_id: z.string(),
  secure_url: z.url(),
  resource_type: z.literal("video"),
  type: z.literal("upload"),
  format: z.literal("mp4"),
  bytes: z.int().positive().max(mediaMaxBytes("video")),
  width: z.int().positive(),
  height: z.int().positive(),
});

export async function confirmCloudinaryVideoAction(publicId: string) {
  if (!await hasAdminSession()) return { ok: false as const, error: "Sign in again before using the uploaded video." };
  if (typeof publicId !== "string" || !/^rohit-portfolio\/videos\/admin-[0-9a-f-]{36}$/.test(publicId)) {
    return { ok: false as const, error: "Cloudinary returned an invalid video ID." };
  }

  try {
    const credentials = cloudinaryCredentials();
    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(credentials.cloud_name)}/resources/video/upload/${encodeURIComponent(publicId)}`, {
      headers: { Authorization: "Basic " + Buffer.from(`${credentials.api_key}:${credentials.api_secret}`).toString("base64") },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Cloudinary video lookup failed");
    const file = cloudinaryDetails.parse(await response.json());
    if (file.public_id !== publicId) throw new Error("Unexpected Cloudinary video ID");
    const asset = cloudinaryVideoAssetSchema.parse({
      provider: "cloudinary", assetId: file.asset_id, publicId, url: file.secure_url,
    });
    assertCloudinaryVideoUrl(asset);
    return { ok: true as const, asset, isVertical: file.height > file.width };
  } catch {
    return { ok: false as const, error: "Cloudinary couldn’t verify this MP4. Try again or check the upload in your Media Library." };
  }
}
