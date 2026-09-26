import type { CivilizationId } from '../types';

/**
 * Last substantive edit to each era's battle data (ISO dates). Used for the
 * visible "last reviewed" line and the Article/WebPage dateModified on battle
 * pages. Update the relevant era when you change its descriptions or facts;
 * a date that moves on every deploy is noise that search engines learn to
 * ignore.
 */
export const BATTLE_CONTENT_UPDATED: Record<CivilizationId, string> = {
  'ancient-egypt-mesopotamia': '2026-09-26',
  'ancient-greece-rome': '2026-09-26',
  'medieval-europe': '2026-09-26',
  'ottoman-islamic': '2026-09-26',
  'east-asia': '2026-09-26',
  'colonial-napoleonic': '2026-09-26',
  'american-wars': '2026-09-26',
  'world-wars': '2026-09-26',
  'south-america': '2026-09-26',
};
