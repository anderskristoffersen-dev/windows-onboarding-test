/** Lavender purple for the animated suffix — Figma node 22518:7191. */
export const ANIMATED_SUFFIX_COLOR = "#bbabff";

/** Fixed width for the two-row animated line block — prevents horizontal jump. */
export const ANIMATED_LINE_WIDTH_PX = 736;

/** Reserved height for active row + ghost preview row. */
export const ANIMATED_LINE_BLOCK_HEIGHT_PX = 52;

/** Default suffix phrases — natural lowercase, cycled on the active line. */
export const DEFAULT_SUFFIX_PHRASES = [
  "when you're online",
  "your location",
  "your IP address",
  "your online searches",
  "the websites you visit",
  "your downloads",
] as const;

export function longestSuffixPhrase(phrases: readonly string[]): string {
  return phrases.reduce((a, b) => (a.length >= b.length ? a : b), phrases[0] ?? "");
}

export function nextPhraseIndex(current: number, total: number): number {
  return (current + 1) % total;
}
