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
  name: string;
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

interface PlayerScoreRow {
  pk: string;
  score: number;
}

interface LeaderRow {
  user_id: string;
  name: string;
  avatar_url: string | null;
  score: number;
  correct: number;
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
 * ranks, and the top signed-in players. A player is identified by their
 * anonymous id and, when signed in, their user id (either row counts as them).
 */
export async function getDailyCommunity(
  dateKey: string,
  anonId: string | null,
  userId: string | null,
): Promise<DailyCommunity> {
  // Best score per distinct player. Signed-in players who played from two
  // browsers collapse onto their user id.
  const { rows: players } = await sql<PlayerScoreRow>`
    SELECT COALESCE(user_id::text, player_key) AS pk, MAX(score)::int AS score
    FROM daily_results
    WHERE date_key = ${dateKey}
    GROUP BY pk
  `;

  const mine = players.find(p => (userId && p.pk === userId) || (anonId && p.pk === anonId));
  const scores = players.map(p => p.score);

  const { rows: leaders } = await sql<LeaderRow>`
    SELECT DISTINCT ON (d.user_id)
      d.user_id::text AS user_id, u.name, u.avatar_url, d.score::int AS score, d.correct::int AS correct
    FROM daily_results d
    JOIN users u ON u.id = d.user_id
    WHERE d.date_key = ${dateKey} AND d.user_id IS NOT NULL
    ORDER BY d.user_id, d.score DESC
  `;
  leaders.sort((a, b) => b.score - a.score || b.correct - a.correct);

  return {
    dateKey,
    totalPlayers: players.length,
    beatPercent: mine ? computeBeatPercent(scores, mine.score) : null,
    rank: mine ? computeRank(scores, mine.score) : null,
    yourScore: mine ? mine.score : null,
    leaderboard: leaders.slice(0, 10).map(l => ({
      name: displayName(l.name),
      avatarUrl: l.avatar_url,
      score: l.score,
      correct: l.correct,
      isYou: l.user_id === userId,
    })),
  };
}

export interface RankedEntry extends LeaderboardEntry {
  rank: number;
  days: number;
}

export interface PeriodLeaderboard {
  period: LeaderboardPeriod;
  /** Signed-in players with at least one result in the period. */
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
 * Signed-in players ranked by total daily points over a period. Only the best
 * result per account per day counts, so playing from two browsers can't double
 * a day. Equal points are split by correct answers; a full tie shares a rank.
 */
export async function getPeriodLeaderboard(
  period: LeaderboardPeriod,
  dateKey: string,
  userId: string | null,
): Promise<PeriodLeaderboard> {
  const { from, to } = periodRange(period, dateKey);
  const { rows } = await sql<RankedRow>`
    WITH per_day AS (
      SELECT DISTINCT ON (user_id, date_key) user_id, score, correct
      FROM daily_results
      WHERE user_id IS NOT NULL AND date_key >= ${from} AND date_key <= ${to}
      ORDER BY user_id, date_key, score DESC, correct DESC
    ), totals AS (
      SELECT user_id, SUM(score)::int AS score, SUM(correct)::int AS correct, COUNT(*)::int AS days
      FROM per_day
      GROUP BY user_id
    ), ranked AS (
      SELECT totals.*,
        RANK() OVER (ORDER BY score DESC, correct DESC)::int AS rank,
        ROW_NUMBER() OVER (ORDER BY score DESC, correct DESC, user_id)::int AS pos,
        COUNT(*) OVER ()::int AS total_players
      FROM totals
    )
    SELECT r.user_id::text AS user_id, u.name, u.avatar_url, r.score, r.correct, r.days,
      r.rank, r.pos, r.total_players
    FROM ranked r
    JOIN users u ON u.id = r.user_id
    WHERE r.pos <= ${BOARD_SIZE} OR r.user_id::text = ${userId}
    ORDER BY r.pos
  `;

  const toEntry = (r: RankedRow): RankedEntry => ({
    rank: r.rank,
    name: displayName(r.name),
    avatarUrl: r.avatar_url,
    score: r.score,
    correct: r.correct,
    days: r.days,
    isYou: r.user_id === userId,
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
