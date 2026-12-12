import { describe, expect, it } from 'vitest';
import { allBattles } from './battles';
import { battleImages } from './battleImages';
import { battleScenes, skirmishes, smokeSources, winterScenes } from './battleScenes';

describe('animated battle artwork', () => {
  it('covers each playable image, including variants and the bespoke Towton scene', () => {
    const ids = new Set(allBattles.map(battle => battle.id));
    const scenes = new Set(Object.keys(battleScenes).map(Number));
    expect(scenes.has(81)).toBe(false);
    scenes.add(81);
    expect(scenes).toEqual(ids);
    expect(new Set(Object.keys(battleImages).map(Number))).toEqual(ids);
    for (const id of [...winterScenes, ...Object.keys(smokeSources).map(Number), ...Object.keys(skirmishes).map(Number)]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('keeps formations, leaders and smoke on the board', () => {
    for (const [id, [, a, b, commands]] of Object.entries(battleScenes)) {
      expect(a, id).not.toEqual(b);
      expect(commands.length, id).toBeGreaterThanOrEqual(2);
      const points = [a, b, ...commands, ...(smokeSources[Number(id)] ?? []), ...(skirmishes[Number(id)] ?? [])];
      for (const [x, y] of points) {
        expect(x > 0 && x < 200 && y > 0 && y < 200, id).toBe(true);
      }
      for (const [, y, height] of commands) {
        expect(height > 0 && y + height < 200, id).toBe(true);
      }
    }
  });
});
