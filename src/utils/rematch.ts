/**
 * Rematches: battles the player gave up on come back later in a run, so a
 * miss turns into something they can still win. Kept in localStorage.
 */

/** Most missed battles remembered; the oldest drop off first. */
export const MAX_MISSED = 40;
/** Rematches allowed in one run, so a run never becomes all repeats. */
export const MAX_REMATCHES_PER_RUN = 2;
/** Rematches start from this round (0-based), after a warm-up. */
export const REMATCH_FROM_ROUND = 2;
/** Chance a round is a rematch when one is available. */
export const REMATCH_CHANCE = 0.35;

export function addMissed(missed: number[], battleId: number): number[] {
  const next = missed.filter(id => id !== battleId);
  next.push(battleId);
  return next.slice(-MAX_MISSED);
}

export function removeMissed(missed: number[], battleId: number): number[] {
  return missed.includes(battleId) ? missed.filter(id => id !== battleId) : missed;
}

/**
 * Picks a missed battle to replay this round, or undefined. `poolIds` limits
 * the pick to battles allowed by the current era/difficulty filters.
 */
export function pickRematch(
  missed: number[],
  playedIds: number[],
  poolIds: Set<number>,
  roundIndex: number,
  rematchesThisRun: number,
  random: () => number = Math.random
): number | undefined {
  if (roundIndex < REMATCH_FROM_ROUND || rematchesThisRun >= MAX_REMATCHES_PER_RUN) return undefined;
  const candidates = missed.filter(id => poolIds.has(id) && !playedIds.includes(id));
  if (candidates.length === 0 || random() >= REMATCH_CHANCE) return undefined;
  // Oldest miss first: it has waited longest for its rematch.
  return candidates[0];
}
