/** The existing ImageKit media-library preview, with the asset version intact. */
export function videoThumbnail(source: string) {
  const url = new URL(source);
  url.pathname = url.pathname.replace(/\/$/, "") + "/ik-thumbnail.jpg";
  return url.toString();
}
