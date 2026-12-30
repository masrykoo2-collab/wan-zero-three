/**
 * Shorten a meta description at a word boundary so search results do not
 * cut it mid-sentence. Text is only trimmed, never rewritten or extended.
 */
export function shortenMetaDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;

  const limit = Math.max(1, maxLength - 1);
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");
  const shortened = (lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : cut)
    .replace(/[\s،,.؛;:!?؟-]+$/u, "")
    .trim();
  return `${shortened}…`;
}
