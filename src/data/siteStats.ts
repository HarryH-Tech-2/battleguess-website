import { allBattles } from './battles';
import { civilizations } from './civilizations';

/**
 * Single source of truth for the headline numbers quoted across the site
 * (meta descriptions, About page, footer, llms.txt, FAQ). Every surface must
 * agree: answer engines cross-reference pages and discount sources that
 * contradict themselves.
 *
 * "Battles" counts distinct historical battles. A handful of gameplay
 * variants share a name with a canonical entry (e.g. ids 31 and 226 are both
 * "Battle of Kadesh"); they are one battle, one encyclopedia page.
 */
export const UNIQUE_BATTLE_COUNT = new Set(allBattles.map(b => b.name.toLowerCase())).size;

export const ERA_COUNT = civilizations.length;

/** Returns only canonical battles (lowest id per name), preserving order. */
export function uniqueBattles() {
  const seen = new Set<string>();
  return allBattles.filter(b => {
    const key = b.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
