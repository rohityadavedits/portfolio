import type { VideoAsset } from "./db/portfolio-models";

export function videoThumbnail(asset: VideoAsset) {
  const source = "provider" in asset ? asset.original : asset;
  if (!source) {
    const url = new URL(asset.url);
    url.pathname = url.pathname.replace(/\.mp4$/, ".jpg");
    return url.toString();
  }
  const url = new URL(source.url);
  url.pathname = url.pathname.replace(/\/$/, "") + "/ik-thumbnail.jpg";
  return url.toString();
}
