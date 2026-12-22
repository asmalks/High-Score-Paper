/** True when two texts say the same thing, ignoring case, spacing and punctuation. */
export function sameText(a: string, b: string): boolean {
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return norm(a) === norm(b);
}
