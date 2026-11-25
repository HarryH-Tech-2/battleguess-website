import { describe, it, expect } from 'vitest';
import { getBattleById } from '../data/battles';
import { DAILY_EASY_FROM, DAILY_EASY_MIX, DAILY_RAMP_FROM, getDailyBattleIds } from './firebase';

const rank = { easy: 0, medium: 1, hard: 2 } as const;

describe('getDailyBattleIds', () => {
  it('keeps the picks for dates before the ramp unchanged', () => {
    // Output of the original algorithm, so past dailies stay reproducible.
    expect(getDailyBattleIds('2026-09-04')).toEqual([65, 185, 33, 25, 193]);
    expect(getDailyBattleIds('2026-10-19')).toEqual([89, 105, 113, 161, 65]);
  });

  it('caps hard battles at three and orders rounds easiest first from the ramp date', () => {
    for (let day = 0; day < 30; day++) {
      const date = new Date(`${DAILY_RAMP_FROM}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + day);
      const ids = getDailyBattleIds(date.toISOString().slice(0, 10));
      const levels = ids.map(id => rank[getBattleById(id)!.difficulty]);
      expect(new Set(ids).size).toBe(5);
      expect(levels.filter(l => l === 2).length).toBeLessThanOrEqual(3);
      expect([...levels].sort()).toEqual(levels);
    }
  });

  it('keeps ramp-era picks unchanged after the easy mix ships', () => {
    expect(getDailyBattleIds('2026-11-25')).toEqual([1, 177, 57, 137, 89]);
  });

  it('serves two easy, two medium and one hard battle, easiest first, from the easy-mix date', () => {
    const seen = new Set<number>();
    for (let day = 0; day < 120; day++) {
      const date = new Date(`${DAILY_EASY_FROM}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + day);
      const ids = getDailyBattleIds(date.toISOString().slice(0, 10));
      expect(new Set(ids).size).toBe(5);
      expect(ids.map(id => getBattleById(id)!.difficulty)).toEqual(DAILY_EASY_MIX);
      ids.forEach(id => seen.add(id));
    }
    // Draws from the whole pool, including battles above id 200.
    expect([...seen].some(id => id > 200)).toBe(true);
  });
});
