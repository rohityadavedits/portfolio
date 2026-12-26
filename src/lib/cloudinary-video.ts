import type { CloudinaryVideoAsset } from "./db/portfolio-models";

export function cloudinaryCredentials() {
  const configured = URL.parse(process.env.CLOUDINARY_URL?.trim() || "");
  if (!configured || configured.protocol !== "cloudinary:" || !configured.hostname ||
      !configured.username || !configured.password) {
    throw new Error("Set a valid CLOUDINARY_URL in .env.");
  }
  return {
    cloud_name: configured.hostname,
    api_key: decodeURIComponent(configured.username),
    api_secret: decodeURIComponent(configured.password),
    secure: true,
  };
}

export function assertCloudinaryVideoUrl(asset: CloudinaryVideoAsset) {
  const { cloud_name } = cloudinaryCredentials();
  const url = new URL(asset.url);
  const parts = url.pathname.split("/");
  if (url.origin !== "https://res.cloudinary.com" || url.username || url.password ||
      url.search || url.hash || parts[1] !== cloud_name || parts[2] !== "video" ||
      parts[3] !== "upload" || !/^v\d+$/.test(parts[4] ?? "") ||
      parts.slice(5).join("/") !== `${asset.publicId}.mp4`) {
    throw new Error("Invalid Cloudinary video delivery URL.");
  }
}
