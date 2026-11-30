export function slugify(text: string, max = 60): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
}

/** Slug with a short random suffix so two "Driver" jobs never collide. */
export function uniqueSlug(text: string): string {
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${slugify(text) || "item"}-${suffix}`;
}
