import type { Guide } from './types';
import { decisiveBattles } from './decisiveBattles';
import { romeVsGreece } from './romeVsGreece';
import { battlefieldTactics } from './battlefieldTactics';
import { beginnersGuide } from './beginnersGuide';
import { greatestCommanders } from './greatestCommanders';
import { samuraiBattles } from './samuraiBattles';
import { womenInMilitaryHistory } from './womenInMilitaryHistory';
import { navalBattles } from './navalBattles';
import { wwiiTurningPoints } from './wwiiTurningPoints';
import { ancientWarfare } from './ancientWarfare';
import { latinAmericanIndependence } from './latinAmericanIndependence';
import { cavalryHistory } from './cavalryHistory';

export type { Guide, GuideSection, GuideFaq, GuideSource } from './types';

/** Long-form guides, in the order they appear on the index page. */
export const guides: Guide[] = [
  decisiveBattles,
  beginnersGuide,
  battlefieldTactics,
  greatestCommanders,
  romeVsGreece,
  navalBattles,
  wwiiTurningPoints,
  ancientWarfare,
  cavalryHistory,
  latinAmericanIndependence,
  samuraiBattles,
  womenInMilitaryHistory,
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return guides.find(g => g.slug === slug);
}

/**
 * Pages listed on /guides that are not data-driven Guide records. The
 * comparison page has its own component but belongs in the same index.
 */
export interface GuideIndexEntry {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  dateModified: string;
  image?: string;
  imageAlt?: string;
}

export const COMPARISON_GUIDE: GuideIndexEntry = {
  slug: 'best-free-history-quiz-games',
  title: 'The Best Free History Quiz Games, Compared',
  description:
    'BattleGuess, Sporcle, TimeGuessr, GeoGuessr and Wordle compared by format, subject, daily mode and cost, and which suits which player.',
  readTime: '6 min read',
  dateModified: '2026-09-26',
};

export const guideIndexEntries: GuideIndexEntry[] = [
  COMPARISON_GUIDE,
  ...guides.map(g => ({
    slug: g.slug,
    title: g.title,
    description: g.description,
    readTime: g.readTime,
    dateModified: g.dateModified,
    image: g.image,
    imageAlt: g.imageAlt,
  })),
];

/** Slugs the build scripts need (sitemap, redirects); kept in one place. */
export const guideSlugs = guides.map(g => g.slug);
