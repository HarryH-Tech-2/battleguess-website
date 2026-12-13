/** Add a wrong guess to the top of the list; a repeat moves up instead of showing twice. */
export function addGuess(guesses: readonly string[], guess: string): string[] {
  const text = guess.trim();
  if (!text) return [...guesses];
  const key = text.toLowerCase();
  return [text, ...guesses.filter(g => g.toLowerCase() !== key)];
}

/** Which way the real year lies from a wrong guess. Null when the guess is close enough to be correct. */
export function yearDirectionHint(guess: number, actual: number): string | null {
  const diff = actual - guess;
  if (Number.isNaN(diff) || Math.abs(diff) <= 10) return null;
  if (diff > 50) return 'Much later...';
  if (diff > 0) return 'A bit later...';
  if (diff < -50) return 'Much earlier...';
  return 'A bit earlier...';
}
