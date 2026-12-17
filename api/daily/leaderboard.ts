import type { VercelRequest, VercelResponse } from '@vercel/node';
import { initializeDatabase } from '../_lib/db.js';
import { extractUser } from '../_lib/auth.js';
import { getDailyCommunity, getPeriodLeaderboard } from '../_lib/daily.js';
import { isLeaderboardPeriod } from '../_lib/dailyStats.js';

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const ANON_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * GET /api/daily/leaderboard?date=YYYY-MM-DD&anonId=...
 * Read-only community view for a day. The Bearer token or anonId marks "you".
 *
 * With &period=day|week|all it returns the full leaderboard for that period
 * instead (the /leaderboard page).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const date = typeof req.query.date === 'string' ? req.query.date : '';
  if (!DATE_KEY_RE.test(date) || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ error: 'Invalid date' });
  }
  const period = req.query.period;
  if (period !== undefined && !isLeaderboardPeriod(period)) {
    return res.status(400).json({ error: 'Invalid period' });
  }
  const anonId = typeof req.query.anonId === 'string' && ANON_ID_RE.test(req.query.anonId) ? req.query.anonId : null;

  try {
    const user = await extractUser(req);
    await initializeDatabase();
    if (period) {
      const board = await getPeriodLeaderboard(period, date, user?.userId ?? null, anonId);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(board);
    }
    const community = await getDailyCommunity(date, anonId, user?.userId ?? null);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(community);
  } catch (error) {
    console.error('Daily leaderboard error:', error);
    return res.status(500).json({ error: 'Could not load leaderboard' });
  }
}
