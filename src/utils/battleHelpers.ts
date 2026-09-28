import type { Battle, CivilizationId } from '../types';
import { civilizations } from '../data/civilizations';

export function getBattleSlug(battle: Battle): string {
  return `${battle.id}-${battle.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`;
}

export function parseBattleId(param: string): number {
  return parseInt(param.split('-')[0], 10);
}

export function getEraDisplayName(civId: CivilizationId): string {
  const civ = civilizations.find(c => c.id === civId);
  return civ?.name || civId;
}

export function getEraIcon(civId: CivilizationId): string {
  const civ = civilizations.find(c => c.id === civId);
  return civ?.icon || '⚔️';
}

export function getEraTimeSpan(civId: CivilizationId): string {
  const civ = civilizations.find(c => c.id === civId);
  return civ?.timeSpan || '';
}

export function formatYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return `${year} CE`;
}

export function withArticle(name: string): string {
  return /^(the|la|el|d-day)\b/i.test(name) ? name : `the ${name}`;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const TITLE_MAX = 60;

/**
 * Search title for a battle page. People searching a battle want the date,
 * who won and who led, so the title promises those answers, using the
 * longest wording that still fits Google's ~60-character title width.
 */
export function battleSeoTitle(battle: Battle, hasResult: boolean): string {
  const year = battle.year < 0 ? `${Math.abs(battle.year)} BCE` : `${battle.year}`;
  const base = `${battle.name} (${year})`;
  const suffixes = hasResult
    ? [': Who Won, Commanders & Facts', ': Who Won & Key Facts', ': Who Won & Facts', ': Key Facts', '']
    : [': Key Facts & Quiz', ': Key Facts', ''];
  for (const withBrand of [true, false]) {
    for (const suffix of suffixes) {
      const title = `${base}${suffix}${withBrand ? ' | BattleGuess' : ''}`;
      if (title.length <= TITLE_MAX) return title;
    }
  }
  return base;
}

/**
 * Meta description that answers the searcher's question in the snippet:
 * when and where, who won, and who commanded.
 */
export function battleMetaDescription(
  battle: Battle,
  details?: { result: string; commanders?: string },
): string {
  // "1827 CE" reads oddly in a snippet; the era marker only helps early dates.
  const year = battle.year >= 1000 ? `${battle.year}` : formatYear(battle.year);
  const lead = `${capitalize(withArticle(battle.name))} was fought in ${year} in ${battle.location}.`;
  if (!details) return truncateMetaDescription(`${lead} ${battle.description}`);

  let text = `${lead} Result: ${capitalize(details.result.trim().replace(/\.?$/, '.'))}`;
  if (text.length > 155) return truncateMetaDescription(text);
  // Add the optional parts only where they fit whole.
  for (const extra of [details.commanders ? ` Commanders: ${details.commanders}.` : '', ' Key facts and a quiz.']) {
    if (extra && text.length + extra.length <= 160) text += extra;
  }
  return text;
}

/**
 * Truncates a string for use in a meta description.
 * Google displays ~155–160 characters in SERP snippets; longer descriptions
 * get cut mid-sentence. This trims at the last sentence break under the
 * limit, or falls back to a word-boundary cut with an ellipsis.
 */
export function truncateMetaDescription(text: string, maxLength = 155): string {
  if (text.length <= maxLength) return text;

  // Prefer a clean break at the end of a sentence within the limit.
  const sliced = text.slice(0, maxLength);
  const sentenceEnd = Math.max(
    sliced.lastIndexOf('. '),
    sliced.lastIndexOf('! '),
    sliced.lastIndexOf('? ')
  );
  // Only accept the sentence break if it keeps a reasonably full snippet —
  // a 90-character description wastes most of the SERP real estate.
  if (sentenceEnd > 110) {
    return text.slice(0, sentenceEnd + 1);
  }

  // Otherwise cut at the last word boundary and append an ellipsis.
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced;
  return cut.replace(/[.,;:!?-]+$/, '') + '…';
}

export function groupBattlesByEra(battles: Battle[]): Record<CivilizationId, Battle[]> {
  const groups: Partial<Record<CivilizationId, Battle[]>> = {};
  for (const battle of battles) {
    if (!groups[battle.civilization]) groups[battle.civilization] = [];
    groups[battle.civilization]!.push(battle);
  }
  // Sort within each era by year
  for (const key of Object.keys(groups) as CivilizationId[]) {
    groups[key]!.sort((a, b) => a.year - b.year);
  }
  return groups as Record<CivilizationId, Battle[]>;
}
