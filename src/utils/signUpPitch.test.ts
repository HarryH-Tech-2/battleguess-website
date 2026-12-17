import { afterEach, describe, expect, it, vi } from 'vitest';
import { dailySignUpPitch, sharedRank } from './signUpPitch';
import { analytics } from './analytics';

const entry = (score: number, isYou = false) => ({ name: 'Guest', isGuest: true, avatarUrl: null, score, correct: 1, isYou });

describe('dailySignUpPitch', () => {
  it('leads with the place a guest holds on the board', () => {
    const pitch = dailySignUpPitch([entry(900), entry(800), entry(700, true)], 1);
    expect(pitch.title).toBe("You're 3rd today as Guest");
    expect(pitch.ctaLabel).toBe('Put my name on it');
    expect(pitch.message).not.toMatch(/streak/);
  });

  it('mentions a streak worth keeping', () => {
    expect(dailySignUpPitch([entry(700, true)], 4).message).toMatch(/4-day streak/);
  });

  it('falls back to the streak when the player is not on the board', () => {
    expect(dailySignUpPitch([entry(900)], 4).title).toBe('Keep your 4-day streak');
    expect(dailySignUpPitch(undefined, 1).title).toBe('Keep your streak going');
  });

  it('does not boast about a score of zero', () => {
    expect(dailySignUpPitch([entry(900), entry(0, true)], 1).title).toBe('Keep your streak going');
  });
});

describe('sharedRank', () => {
  it('gives equal scores the same place, as the rank above the board does', () => {
    const board = [entry(900), entry(500), entry(500, true), entry(100)];
    expect(board.map(e => sharedRank(board, e))).toEqual([1, 2, 2, 4]);
  });
});

describe('analytics.signUp', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('reports which button the sign-up came from', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    analytics.signUp('google', 'leaderboard');
    expect(gtag).toHaveBeenCalledWith('event', 'sign_up', { method: 'google', placement: 'leaderboard' });
  });
});
