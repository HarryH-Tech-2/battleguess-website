import type { Battle, Difficulty } from '../types';

/**
 * Two thirds of the battle pool is marked hard, and players win under one in
 * five hard rounds. A run on "all" difficulties used to open with mostly hard
 * battles, so new players lost four of their first five rounds. With "all"
 * selected, the run now opens on easy and medium battles and brings hard ones
 * in as the player gets answers right.
 */
export function rampDifficulties(correctGuesses: number): Difficulty[] {
  if (correctGuesses < 3) return ['easy', 'medium'];
  if (correctGuesses < 6) return ['medium', 'hard'];
  return ['easy', 'medium', 'hard'];
}

/**
 * Picks the next battle from `pool`, skipping `playedIds`. When the player
 * chose "all" difficulties the pick follows the ramp above; a tier that has
 * run dry (for example after filtering to one civilization) falls back to
 * every unplayed battle so the run never stalls.
 */
export function pickRampedBattle(
  pool: Battle[],
  playedIds: number[],
  correctGuesses: number,
  selectedDifficulty: Difficulty | 'all',
  random: () => number = Math.random
): Battle | undefined {
  const remaining = pool.filter(b => !playedIds.includes(b.id) &&
    (selectedDifficulty === 'all' || b.difficulty === selectedDifficulty));
  if (remaining.length === 0) return undefined;

  let candidates = remaining;
  if (selectedDifficulty === 'all') {
    const tiers = rampDifficulties(correctGuesses);
    const ramped = remaining.filter(b => tiers.includes(b.difficulty));
    if (ramped.length > 0) candidates = ramped;
  }
  return candidates[Math.floor(random() * candidates.length)];
}
