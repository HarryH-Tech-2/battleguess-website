import { decodeShare, encodeShare } from '../utils/shareLink';
import type { Difficulty } from '../types';
import { allBattles, getBattleById } from '../data/battles';

// =============================================
// Local utilities (no backend/Firebase dependency)
// =============================================

export function getPlayerName(): string {
  return localStorage.getItem('battleguess-player-name') || 'Anonymous Commander';
}

export function setPlayerName(name: string) {
  localStorage.setItem('battleguess-player-name', name);
}

// =============================================
// Daily Challenge
// =============================================

export function getDailyDateKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// From this date the daily caps hard battles and runs easiest first. Earlier
// dates keep their original picks so past results and leaderboards still line
// up with the battles that were played.
export const DAILY_RAMP_FROM = '2026-10-20';
const MAX_DAILY_HARD = 3;
const DIFFICULTY_ORDER: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

// From this date the daily is a fixed easier mix: two easy, two medium and one
// hard battle, drawn from the whole pool and played easiest first. Players were
// losing most daily rounds when up to three of the five were hard.
export const DAILY_EASY_FROM = '2026-11-26';
export const DAILY_EASY_MIX: readonly Difficulty[] = ['easy', 'easy', 'medium', 'medium', 'hard'];

function pickEasyDaily(seed: number): number[] {
  const byTier: Record<Difficulty, number[]> = { easy: [], medium: [], hard: [] };
  for (const b of allBattles) byTier[b.difficulty].push(b.id);
  for (const tier of Object.values(byTier)) tier.sort((a, b) => a - b);

  const ids: number[] = [];
  let s = seed;
  for (const tier of DAILY_EASY_MIX) {
    const pool = byTier[tier];
    let id: number;
    do {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      id = pool[s % pool.length];
    } while (ids.includes(id));
    ids.push(id);
  }
  return ids;
}

// Deterministic daily battle selection (seeded by date)
export function getDailyBattleIds(dateKey: string): number[] {
  // Simple hash from date string to get a seed
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = ((seed << 5) - seed + dateKey.charCodeAt(i)) | 0;
  }

  if (dateKey >= DAILY_EASY_FROM) return pickEasyDaily(Math.abs(seed));

  const ramp = dateKey >= DAILY_RAMP_FROM;
  const difficultyOf = (id: number) => getBattleById(id)?.difficulty ?? 'hard';

  // Use seed to select 5 battle IDs from 1-200
  const ids: number[] = [];
  let hardCount = 0;
  let s = Math.abs(seed);
  while (ids.length < 5) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const id = (s % 200) + 1;
    if (ids.includes(id)) continue;
    if (ramp && difficultyOf(id) === 'hard') {
      if (hardCount >= MAX_DAILY_HARD) continue;
      hardCount++;
    }
    ids.push(id);
  }
  if (ramp) {
    ids.sort((a, b) => DIFFICULTY_ORDER[difficultyOf(a)] - DIFFICULTY_ORDER[difficultyOf(b)]);
  }
  return ids;
}

// =============================================
// Challenge Mode (URL-based, no backend needed)
// =============================================

export interface Challenge {
  challengeId: string;
  creatorId: string;
  creatorName: string;
  battleIds: number[];
  creatorScore: number;
  creatorCorrect: number;
  difficulty: string;
  civilization: string;
  createdAt: number;
  /** What was shared: a classic run, a daily, a map run or a set challenge. */
  kind?: 'run' | 'daily' | 'map' | 'challenge';
  /** The sharer's result per battle: g / y / r. */
  marks?: string;
  dayNumber?: number;
}

export interface ChallengeAttempt {
  playerId: string;
  playerName: string;
  score: number;
  correctGuesses: number;
  timestamp: number;
}

export function createChallenge(
  battleIds: number[],
  creatorScore: number,
  creatorCorrect: number,
  difficulty: string,
  civilization: string,
  marks = ''
): string {
  return encodeShare({
    t: 'challenge', b: battleIds, s: creatorScore, c: creatorCorrect,
    d: difficulty, v: civilization, n: getPlayerName(), m: marks,
  });
}

export function getChallenge(challengeId: string): Challenge | null {
  // Accepts /s/ share codes (base64url) and older ?challenge= links (base64).
  const p = decodeShare(challengeId);
  if (!p) return null;
  return {
    challengeId,
    creatorId: 'offline',
    creatorName: p.n,
    battleIds: p.b,
    creatorScore: p.s,
    creatorCorrect: p.c,
    difficulty: p.d || 'all',
    civilization: p.v || 'all',
    createdAt: Date.now(),
    kind: p.t,
    marks: p.m,
    dayNumber: p.k,
  };
}
