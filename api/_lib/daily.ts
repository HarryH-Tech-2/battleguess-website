import { sql } from './db.js';
import {
  advanceStreakRow,
  computeBeatPercent,
  computeRank,
  displayName,
  periodRange,
  type DailyResultInput,
  type LeaderboardPeriod,
  type StreakRow,
} from './dailyStats.js';

export interface LeaderboardEntry {
  /** "Guest" for players without an account; the client translates it. */
  name: string;
  isGuest: boolean;
  avatarUrl: string | null;
  score: number;
  correct: number;
  isYou: boolean;
}

export interface DailyCommunity {
  dateKey: string;
  totalPlayers: number;
  /** Percent of other players this player beat; null if nobody else played. */
  beatPercent: number | null;
  rank: number | null;
  yourScore: number | null;
  leaderboard: LeaderboardEntry[];
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  lastPlayedDate: string | null;
}

/**
 * A player is an account (`user_id`) or, without one, a browser (`guest_key`);
 * the other is null. `guest_key` is the browser's anonymous id, which is
 * enough to submit results as that player, so it must never reach a response.
 */
interface LeaderRow {
  user_id: string | null;
  guest_key: string | null;
  name: string | null;
  avatar_url: string | null;
  score: number;
  correct: number;
}

/** Sent by every browser that blocks storage, so it isn't one player. */
const SHARED_GUEST_KEY = 'anon-no-storage';

function toLeaderboardEntry(row: LeaderRow, isYou: boolean): LeaderboardEntry {
  const isGuest = row.user_id === null;
  return {
    name: isGuest ? 'Guest' : displayName(row.name),
    isGuest,
    avatarUrl: row.avatar_url,
    score: row.score,
    correct: row.correct,
    isYou,
  };
}

/** Insert the day's result. A second submission for the same player only attaches the user id. */
export async function upsertDailyResult(input: DailyResultInput, userId: string | null): Promise<void> {
  await sql`
    INSERT INTO daily_results (date_key, player_key, user_id, score, correct, marks)
    VALUES (${input.dateKey}, ${input.anonId}, ${userId}, ${input.score}, ${input.correct}, ${input.marks})
    ON CONFLICT (date_key, player_key)
    DO UPDATE SET user_id = COALESCE(EXCLUDED.user_id, daily_results.user_id)
  `;
}

/**
 * Community picture for one day: how many played, how the given player
 * ranks, and the top players. A player is identified by their anonymous id
 * and, when signed in, their user id (either row counts as them).
 */
export async function getDailyCommunity(
  dateKey: string,
  anonId: string | null,
  userId: string | null,
): Promise<DailyCommunity> {
  // Best score per distinct player. Signed-in players who played from two
  // browsers collapse onto their user id.
  const { rows: players } = await sql<LeaderRow>`
    WITH results AS (
      SELECT user_id, CASE WHEN user_id IS NULL THEN player_key END AS guest_key, score, correct
      FROM daily_results
      WHERE date_key = ${dateKey}
    ), best AS (
      SELECT DISTINCT ON (user_id, guest_key) user_id, guest_key, score, correct
      FROM results
      ORDER BY user_id, guest_key, score DESC, correct DESC
    )
    SELECT b.user_id::text AS user_id, b.guest_key, u.name, u.avatar_url,
      b.score::int AS score, b.correct::int AS correct
    FROM best b
    LEFT JOIN users u ON u.id = b.user_id
  `;

  const mine =
    players.find(p => userId !== null && p.user_id === userId) ??
    players.find(p => anonId !== null && p.guest_key === anonId);
  const scores = players.map(p => p.score);
  const leaders = players
    .filter(p => p.guest_key !== SHARED_GUEST_KEY)
    .sort((a, b) => b.score - a.score || b.correct - a.correct);

  return {
    dateKey,
    totalPlayers: players.length,
    beatPercent: mine ? computeBeatPercent(scores, mine.score) : null,
    rank: mine ? computeRank(scores, mine.score) : null,
    yourScore: mine ? mine.score : null,
    leaderboard: leaders.slice(0, 10).map(l => toLeaderboardEntry(l, l === mine)),
  };
}

export interface RankedEntry extends LeaderboardEntry {
  rank: number;
  days: number;
}

export interface PeriodLeaderboard {
  period: LeaderboardPeriod;
  /** Players, guests included, with at least one result in the period. */
  totalPlayers: number;
  entries: RankedEntry[];
  /** The requesting player's row when it falls below the listed entries. */
  you: RankedEntry | null;
}

interface RankedRow extends LeaderRow {
  days: number;
  rank: number;
  pos: number;
  total_players: number;
}

const BOARD_SIZE = 50;

/**
 * Players ranked by total daily points over a period, guests included. Only
 * the best result per account per day counts, so playing from two browsers
 * can't double a day. A signed-in player's own row is their account's; a
 * signed-out player's is their browser's. Equal points are split by correct answers; a full tie shares a rank.
 */
export async function getPeriodLeaderboard(
  period: LeaderboardPeriod,
  dateKey: string,
  userId: string | null,
  anonId: string | null,
): Promise<PeriodLeaderboard> {
  const { from, to } = periodRange(period, dateKey);
  const guestKey = userId ? null : anonId;
  const { rows } = await sql<RankedRow>`
    WITH results AS (
      SELECT user_id, CASE WHEN user_id IS NULL THEN player_key END AS guest_key, date_key, score, correct
      FROM daily_results
      WHERE date_key >= ${from} AND date_key <= ${to}
        AND (user_id IS NOT NULL OR player_key <> ${SHARED_GUEST_KEY})
    ), per_day AS (
      SELECT DISTINCT ON (user_id, guest_key, date_key) user_id, guest_key, score, correct
      FROM results
      ORDER BY user_id, guest_key, date_key, score DESC, correct DESC
    ), totals AS (
      SELECT user_id, guest_key, SUM(score)::int AS score, SUM(correct)::int AS correct, COUNT(*)::int AS days
      FROM per_day
      GROUP BY user_id, guest_key
    ), ranked AS (
      SELECT totals.*,
        RANK() OVER (ORDER BY score DESC, correct DESC)::int AS rank,
        ROW_NUMBER() OVER (ORDER BY score DESC, correct DESC, user_id, guest_key)::int AS pos,
        COUNT(*) OVER ()::int AS total_players
      FROM totals
    )
    SELECT r.user_id::text AS user_id, r.guest_key, u.name, u.avatar_url, r.score, r.correct, r.days,
      r.rank, r.pos, r.total_players
    FROM ranked r
    LEFT JOIN users u ON u.id = r.user_id
    WHERE r.pos <= ${BOARD_SIZE} OR r.user_id::text = ${userId} OR r.guest_key = ${guestKey}
    ORDER BY r.pos
  `;

  const toEntry = (r: RankedRow): RankedEntry => ({
    ...toLeaderboardEntry(r, r.user_id === null ? r.guest_key === guestKey : r.user_id === userId),
    rank: r.rank,
    days: r.days,
  });
  const below = rows.find(r => r.pos > BOARD_SIZE);
  return {
    period,
    totalPlayers: rows[0]?.total_players ?? 0,
    entries: rows.filter(r => r.pos <= BOARD_SIZE).map(toEntry),
    you: below ? toEntry(below) : null,
  };
}

/** Advance the signed-in user's server streak for a completed daily and return it. */
export async function recordUserStreak(userId: string, dateKey: string): Promise<StreakSummary> {
  await sql`INSERT INTO user_stats (user_id) VALUES (${userId}) ON CONFLICT (user_id) DO NOTHING`;
  const { rows } = await sql<{ current_streak: number; longest_streak: number; last_played_date: Date | string | null }>`
    SELECT current_streak, longest_streak, last_played_date FROM user_stats WHERE user_id = ${userId}
  `;
  const row: StreakRow = {
    current_streak: rows[0]?.current_streak ?? 0,
    longest_streak: rows[0]?.longest_streak ?? 0,
    last_played_date: toDateKey(rows[0]?.last_played_date ?? null),
  };
  const next = advanceStreakRow(row, dateKey);
  if (next !== row) {
    await sql`
      UPDATE user_stats
      SET current_streak = ${next.current_streak},
          longest_streak = ${next.longest_streak},
          last_played_date = ${next.last_played_date}::DATE,
          total_games = total_games + 1
      WHERE user_id = ${userId}
    `;
  }
  return {
    currentStreak: next.current_streak,
    longestStreak: next.longest_streak,
    lastPlayedDate: next.last_played_date,
  };
}

export async function getUserStreak(userId: string): Promise<StreakSummary> {
  const { rows } = await sql<{ current_streak: number; longest_streak: number; last_played_date: Date | string | null }>`
    SELECT current_streak, longest_streak, last_played_date FROM user_stats WHERE user_id = ${userId}
  `;
  return {
    currentStreak: rows[0]?.current_streak ?? 0,
    longestStreak: rows[0]?.longest_streak ?? 0,
    lastPlayedDate: toDateKey(rows[0]?.last_played_date ?? null),
  };
}

// `pg` returns DATE columns as JS Dates at local midnight; normalise to YYYY-MM-DD.
function toDateKey(value: Date | string | null): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, '0');
  const d = String(value.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
