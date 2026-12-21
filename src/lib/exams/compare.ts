/** How many exams can be compared at once. */
export const MAX_COMPARE = 3;

const SLUG = /^[a-z0-9-]{1,120}$/;

/** Reads `?exams=a,b,c`: valid slugs only, no duplicates, at most MAX_COMPARE. */
export function readCompareSlugs(raw: string | string[] | undefined): string[] {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return [];
  const slugs = value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => SLUG.test(s));
  return Array.from(new Set(slugs)).slice(0, MAX_COMPARE);
}
