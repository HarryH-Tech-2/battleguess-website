import type { ShareCode } from './shareCode.js';
import { heroIndex } from './heroBattle.js';

/** The card font only covers Latin script; other characters would render as boxes. */
export function cardName(name: string): string {
  return name.replace(/[^ -ɏ]/g, '').trim() || 'A friend';
}

export interface OgCopy {
  kicker: string;
  headline: string;
  sub: string;
  big: string;
  bigLabel: string;
  pill: string;
  /** Battle whose painting fills the right half. */
  heroId: number;
}

/** Fallback card (no or bad share code) shows this battle. */
export const DEFAULT_HERO_ID = 145;

/** Every line of text on the link-preview card for a share code. */
export function ogCopy(p: ShareCode | null): OgCopy {
  if (!p) {
    return {
      kicker: 'FREE MILITARY HISTORY GAME',
      headline: 'Which battle is this?',
      sub: 'Guess famous battles from a single painting.',
      big: '',
      bigLabel: '',
      pill: 'Play free at battleguess.app',
      heroId: DEFAULT_HERO_ID,
    };
  }
  const name = cardName(p.n);
  const isMap = p.t === 'map';
  return {
    kicker: p.t === 'daily' ? `DAILY CHALLENGE${p.k ? ` #${p.k}` : ''}` : `${name.toUpperCase()} CHALLENGES YOU`,
    headline: isMap ? 'Where was this fought?' : 'Which battle is this?',
    sub: isMap
      ? `${name} pinned it. Your turn.`
      : p.c > 0
        ? `${name} named it. Your turn.`
        : `${name} was stumped. Can you name it?`,
    big: isMap ? p.s.toLocaleString('en-US') : `${p.c}/${p.b.length}`,
    bigLabel: isMap ? 'points' : 'named',
    pill: 'Can you beat it? battleguess.app',
    heroId: p.b[heroIndex(p.m)] ?? p.b[0],
  };
}
