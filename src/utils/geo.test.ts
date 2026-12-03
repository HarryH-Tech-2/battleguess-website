import { describe, expect, it } from 'vitest';
import { distanceKm, mapPoints, MAP_MAX_POINTS } from './geo';
import { addMissed, pickRematch, removeMissed, MAX_MISSED } from './rematch';

describe('map distance and points', () => {
  it('measures great-circle distance', () => {
    // London to Paris is about 344 km.
    expect(distanceKm(51.5074, -0.1278, 48.8566, 2.3522)).toBeGreaterThan(330);
    expect(distanceKm(51.5074, -0.1278, 48.8566, 2.3522)).toBeLessThan(360);
    // Across the date line: 1 degree of longitude at the equator, not 359.
    expect(distanceKm(0, 179.5, 0, -179.5)).toBeLessThan(120);
  });

  it('gives full marks up close and decays with distance', () => {
    expect(mapPoints(0)).toBe(MAP_MAX_POINTS);
    expect(mapPoints(25)).toBe(MAP_MAX_POINTS);
    expect(mapPoints(500)).toBeGreaterThan(300);
    expect(mapPoints(2000)).toBeLessThan(150);
    expect(mapPoints(10000)).toBeLessThan(5);
  });
});

describe('rematches', () => {
  it('remembers misses once, newest last, capped', () => {
    let m: number[] = [];
    m = addMissed(m, 5);
    m = addMissed(m, 7);
    m = addMissed(m, 5);
    expect(m).toEqual([7, 5]);
    for (let i = 100; i < 200; i++) m = addMissed(m, i);
    expect(m).toHaveLength(MAX_MISSED);
    expect(removeMissed([1, 2, 3], 2)).toEqual([1, 3]);
  });

  it('only rematches after the warm-up, within the pool, up to the per-run cap', () => {
    const pool = new Set([1, 2, 3]);
    const always = () => 0;
    expect(pickRematch([2], [], pool, 1, 0, always)).toBeUndefined(); // warm-up
    expect(pickRematch([2], [], pool, 2, 0, always)).toBe(2);
    expect(pickRematch([9], [], pool, 3, 0, always)).toBeUndefined(); // not in era filter
    expect(pickRematch([2], [2], pool, 3, 0, always)).toBeUndefined(); // already played this run
    expect(pickRematch([2], [], pool, 3, 2, always)).toBeUndefined(); // cap reached
    expect(pickRematch([2], [], pool, 3, 0, () => 0.99)).toBeUndefined(); // dice said no
  });
});
