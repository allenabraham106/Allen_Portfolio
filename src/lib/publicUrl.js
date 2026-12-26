/** URL for a file in public/, aware of the GitHub Pages base path. */
export function publicUrl(path) {
  if (/^https?:/.test(path)) return path;
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}
