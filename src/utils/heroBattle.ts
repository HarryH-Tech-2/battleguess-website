/**
 * Which battle a share card shows as its "mystery" painting.
 * Marks are the share-code letters: g = named with no hints, y = named with hints,
 * r = missed. Prefer a clean win, then any win, then the first battle played, so the
 * saved card and the link preview always show the same painting.
 *
 * A copy lives in api/_lib/heroBattle.ts (the api/ tsconfig cannot import from src/,
 * and the Vite dev server routes /api/* to functions). shareCard.test.ts keeps them equal.
 */
export function heroIndex(marks: string): number {
  const g = marks.indexOf('g');
  if (g >= 0) return g;
  const y = marks.indexOf('y');
  return y >= 0 ? y : 0;
}
