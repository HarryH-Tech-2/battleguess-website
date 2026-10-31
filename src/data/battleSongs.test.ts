import { describe, it, expect } from 'vitest';
import { battleSongs } from './battleSongs';
import { allBattles } from './battles';

describe('battleSongs', () => {
  it('only references real battles, each mapped to at most one song', () => {
    const ids = new Set(allBattles.map(b => b.id));
    const seen = new Set<number>();
    for (const song of battleSongs) {
      for (const id of song.battleIds) {
        expect(ids.has(id), `${song.title}: unknown battle ${id}`).toBe(true);
        expect(seen.has(id), `battle ${id} mapped twice`).toBe(false);
        seen.add(id);
      }
    }
  });
});
