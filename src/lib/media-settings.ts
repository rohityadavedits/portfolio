export const mediaKinds = ["image", "video", "resume"] as const;
export type MediaKind = (typeof mediaKinds)[number];

export const mediaRules = {
  image: {
    types: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/svg+xml"],
    extensions: /\.(jpe?g|png|webp|gif|avif|svg)$/i,
    maxMB: 20,
  },
  video: {
    types: ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"],
    extensions: /\.(mp4|webm|mov|m4v)$/i,
    maxMB: 300,
  },
  resume: {
    types: ["application/pdf"],
    extensions: /\.pdf$/i,
    maxMB: 15,
  },
};

export function mediaKind(file: Pick<File, "name" | "type">): MediaKind | undefined {
  return mediaKinds.find((kind) => {
    const rule = mediaRules[kind];
    return rule.extensions.test(file.name) &&
      (!file.type || file.type === "application/octet-stream" || rule.types.includes(file.type));
  });
}
