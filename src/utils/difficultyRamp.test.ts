import { describe, it, expect } from 'vitest';
import type { Battle } from '../types';
import { pickRampedBattle, rampDifficulties } from './difficultyRamp';

const battle = (id: number, difficulty: Battle['difficulty']) => ({ id, difficulty }) as Battle;
const pool = [battle(1, 'easy'), battle(2, 'medium'), battle(3, 'hard'), battle(4, 'hard')];

describe('rampDifficulties', () => {
  it('opens on easy and medium, then brings in hard', () => {
    expect(rampDifficulties(0)).toEqual(['easy', 'medium']);
    expect(rampDifficulties(3)).toEqual(['medium', 'hard']);
    expect(rampDifficulties(6)).toEqual(['easy', 'medium', 'hard']);
  });
});

describe('pickRampedBattle', () => {
  it('never opens a fresh "all" run on a hard battle', () => {
    for (let i = 0; i < 20; i++) {
      const pick = pickRampedBattle(pool, [], 0, 'all', () => i / 20);
      expect(pick?.difficulty).not.toBe('hard');
    }
  });

  it('falls back to any unplayed battle when the tier is used up', () => {
    expect(pickRampedBattle(pool, [1, 2], 0, 'all')?.difficulty).toBe('hard');
  });

  it('respects an explicitly chosen difficulty', () => {
    expect(pickRampedBattle(pool, [], 0, 'hard', () => 0)?.difficulty).toBe('hard');
    expect(pickRampedBattle(pool, [1], 0, 'easy')).toBeUndefined();
  });

  it('returns undefined when every battle has been played', () => {
    expect(pickRampedBattle(pool, [1, 2, 3, 4], 0, 'all')).toBeUndefined();
  });
});
