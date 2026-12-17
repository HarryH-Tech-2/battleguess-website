import type { LeaderboardEntry } from '../services/dailyApi';

const ORDINALS = new Intl.PluralRules('en', { type: 'ordinal' });
const SUFFIX: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' };

function ordinal(n: number): string {
  return `${n}${SUFFIX[ORDINALS.select(n)]}`;
}

/** 1-based place on the board; equal scores share a place. */
export function sharedRank(board: readonly LeaderboardEntry[], entry: LeaderboardEntry): number {
  return 1 + board.filter(e => e.score > entry.score).length;
}

export interface SignUpPitch {
  title: string;
  message: string;
  ctaLabel: string;
  modalHeading: string;
  modalSubheading: string;
}

/**
 * Sign-up prompt after a Daily Challenge. A guest who can see their own row
 * on the board is asked to put their name on it; anyone else is offered a
 * way to keep their streak.
 */
export function dailySignUpPitch(board: readonly LeaderboardEntry[] | undefined, streak: number): SignUpPitch {
  const you = board?.find(e => e.isYou);
  if (board && you && you.score > 0) {
    const place = ordinal(sharedRank(board, you));
    return {
      title: `You're ${place} today as Guest`,
      message: streak > 1
        ? `A free account puts your name on the leaderboard and keeps your ${streak}-day streak.`
        : 'A free account puts your name on the leaderboard.',
      ctaLabel: 'Put my name on it',
      modalHeading: 'Put your name on the board',
      modalSubheading: `You're ${place} today. Today's result moves to your free account.`,
    };
  }
  return {
    title: streak > 1 ? `Keep your ${streak}-day streak` : 'Keep your streak going',
    message: "Right now it lives only in this browser. A free account saves it, syncs it to your other devices, and puts your name on today's leaderboard.",
    ctaLabel: 'Save my streak',
    modalHeading: 'Save your streak',
    modalSubheading: 'Free account. Your streak, scores and leaderboard spot stay with you.',
  };
}
