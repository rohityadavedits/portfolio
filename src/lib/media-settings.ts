export const mediaKinds = ["image", "video", "resume"] as const;
export type MediaKind = (typeof mediaKinds)[number];

export const mediaRules = {
  image: {
    types: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/svg+xml"],
    extensions: /\.(jpe?g|png|webp|gif|avif|svg)$/i,
    maxMB: 20,
  },
  video: {
    types: ["video/mp4"],
    extensions: /\.mp4$/i,
    maxMB: 100,
  },
  resume: {
    types: ["application/pdf"],
    extensions: /\.pdf$/i,
    maxMB: 15,
  },
};

export function mediaMaxBytes(kind: MediaKind) {
  return mediaRules[kind].maxMB * (kind === "video" ? 1_000_000 : 1024 * 1024);
}

export function mediaKind(file: Pick<File, "name" | "type">): MediaKind | undefined {
  return mediaKinds.find((kind) => {
    const rule = mediaRules[kind];
    return rule.extensions.test(file.name) &&
      (!file.type || file.type === "application/octet-stream" || rule.types.includes(file.type));
  });
}
