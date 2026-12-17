import { beforeEach, describe, expect, it, vi } from 'vitest';

// The SQL itself needs a Postgres; these pin down what leaves the server.
const { sql } = vi.hoisted(() => ({ sql: vi.fn() }));
vi.mock('./db.js', () => ({ sql }));

import { getDailyCommunity, getPeriodLeaderboard } from './daily';

const USER = '11111111-1111-4111-8111-111111111111';
const GUEST = 'guest-browser-aaaa';
const OTHER_GUEST = 'guest-browser-bbbb';

const signedIn = { user_id: USER, guest_key: null, name: 'Ada Lovelace', avatar_url: null, score: 900, correct: 4 };
const guest = { user_id: null, guest_key: GUEST, name: null, avatar_url: null, score: 1200, correct: 5 };
const otherGuest = { ...guest, guest_key: OTHER_GUEST, score: 300, correct: 1 };
const ranked = (row: object, pos: number) => ({ ...row, days: 1, rank: pos, pos, total_players: 60 });

beforeEach(() => sql.mockReset());

describe('getPeriodLeaderboard', () => {
  it('lists a signed-out player as Guest and marks their own row', async () => {
    sql.mockResolvedValue({ rows: [ranked(guest, 1), ranked(signedIn, 2), ranked(otherGuest, 3)] });
    const board = await getPeriodLeaderboard('week', '2026-12-17', null, GUEST);
    expect(board.entries.map(e => [e.name, e.isGuest, e.isYou])).toEqual([
      ['Guest', true, true],
      ['Ada L.', false, false],
      ['Guest', true, false],
    ]);
  });

  it('never sends browser ids to the client', async () => {
    sql.mockResolvedValue({ rows: [ranked(guest, 1), ranked(otherGuest, 51)] });
    const board = await getPeriodLeaderboard('all', '2026-12-17', null, OTHER_GUEST);
    expect(board.you?.isYou).toBe(true);
    expect(JSON.stringify(board)).not.toContain('guest-browser');
  });

  it('marks only the account row when the player is signed in', async () => {
    sql.mockResolvedValue({ rows: [ranked(guest, 1), ranked(signedIn, 2)] });
    const board = await getPeriodLeaderboard('week', '2026-12-17', USER, GUEST);
    expect(board.entries.map(e => e.isYou)).toEqual([false, true]);
  });
});

describe('getDailyCommunity', () => {
  it('puts guests in the top 10 in score order without their browser ids', async () => {
    sql.mockResolvedValue({ rows: [signedIn, otherGuest, guest] });
    const day = await getDailyCommunity('2026-12-17', GUEST, null);
    expect(day.leaderboard.map(e => [e.name, e.score, e.isYou])).toEqual([
      ['Guest', 1200, true],
      ['Ada L.', 900, false],
      ['Guest', 300, false],
    ]);
    expect(day).toMatchObject({ totalPlayers: 3, rank: 1, yourScore: 1200, beatPercent: 100 });
    expect(JSON.stringify(day)).not.toContain('guest-browser');
  });

  it('counts the shared no-storage id in the percentile but does not list it', async () => {
    sql.mockResolvedValue({ rows: [signedIn, { ...guest, guest_key: 'anon-no-storage' }] });
    const day = await getDailyCommunity('2026-12-17', null, USER);
    expect(day.totalPlayers).toBe(2);
    expect(day.leaderboard.map(e => e.name)).toEqual(['Ada L.']);
  });
});
