import { getBattleById } from './battles';
import { formatYear, withArticle } from '../utils/battleHelpers';

export interface SampleQuestion {
  question: string;
  answer: string;
  /** Encyclopedia battle id, for linking the answer. */
  battleId: number;
}

/**
 * Three sample rounds per game mode, shown on the mode page (answers hidden
 * behind a reveal) and mirrored as schema.org Quiz markup. Built from live
 * battle data so a question can never drift from the game's own answer.
 */
const SAMPLE_BATTLES: Record<string, number[]> = {
  classic: [1, 4, 11],
  daily: [2, 6, 7],
  challenge: [14, 3, 8],
  campaign: [10, 28, 59],
  'reverse-year': [3, 7, 197],
  map: [1, 12, 26],
};

export function getModeSampleQuestions(slug: string): SampleQuestion[] {
  return (SAMPLE_BATTLES[slug] ?? []).flatMap(id => {
    const b = getBattleById(id);
    if (!b) return [];
    if (slug === 'map') {
      return [{ question: `Where was the ${b.name.replace(/^the /i, '')} (${b.year >= 1000 ? b.year : formatYear(b.year)}) fought? Drop your pin.`, answer: `In present-day ${b.location}.`, battleId: id }];
    }
    if (slug === 'reverse-year') {
      return [{ question: `In what year was the ${b.name.replace(/^the /i, '')} fought?`, answer: `${withArticle(b.name).replace(/^t/, 'T')} was fought in ${b.year >= 1000 ? b.year : formatYear(b.year)}.`, battleId: id }];
    }
    // First and last clue: one sets the scene, the other is the giveaway.
    const clues = [b.hints[0], b.hints[b.hints.length - 1]].map(h => h.replace(/\.?$/, '.')).join(' ');
    return [{ question: `Which battle is this? ${clues}`, answer: `${b.name} (${b.year >= 1000 ? b.year : formatYear(b.year)}).`, battleId: id }];
  });
}
