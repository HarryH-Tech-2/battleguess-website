import { describe, expect, it } from 'vitest';
import { heroIndex } from './heroBattle';
import { heroIndex as serverHeroIndex } from '../../api/_lib/heroBattle';
import { pickHeroBattleId, shareCardCopy, type ShareCardData } from './shareCard';

const base: ShareCardData = {
  score: 1240,
  accuracy: 80,
  streak: 4,
  rank: 'General',
  battlesWon: 8,
  totalBattles: 10,
  battleResults: [
    { battleId: 5, correct: false, hintsUsed: 0, difficulty: 'easy' },
    { battleId: 12, correct: true, hintsUsed: 1, difficulty: 'easy' },
    { battleId: 145, correct: true, hintsUsed: 0, difficulty: 'easy' },
  ],
};

describe('hero battle', () => {
  it('prefers a clean win, then any win, then the first battle', () => {
    expect(heroIndex('ryg')).toBe(2);
    expect(heroIndex('ryy')).toBe(1);
    expect(heroIndex('rrr')).toBe(0);
    expect(heroIndex('')).toBe(0);
  });

  it('client and server copies agree', () => {
    for (const m of ['', 'r', 'y', 'g', 'ryg', 'ryy', 'rrr', 'yyg', 'gry']) {
      expect(serverHeroIndex(m)).toBe(heroIndex(m));
    }
  });

  it('saved card picks the same battle as the link preview', () => {
    expect(pickHeroBattleId(base.battleResults)).toBe(145);
    expect(pickHeroBattleId([])).toBeNull();
  });
});

describe('share card copy', () => {
  it('uses the naming hook for normal runs', () => {
    const c = shareCardCopy(base);
    expect(c.hook).toBe('I named this battle from the painting alone.');
    expect(c.ask).toBe('Can you?');
    expect(c.big).toBe('8/10');
  });

  it('says daily and the day number for the daily', () => {
    const c = shareCardCopy({ ...base, isDaily: true, rank: 'Daily #214' });
    expect(c.kicker).toBe('DAILY CHALLENGE #214');
  });

  it('uses a dating hook in reverse-year mode', () => {
    expect(shareCardCopy({ ...base, mode: 'reverse-year' }).hook).toBe('I dated this battle from the painting alone.');
  });

  it('shows points and a where-hook in map mode', () => {
    const c = shareCardCopy({ ...base, mode: 'map' });
    expect(c.big).toBe('1,240');
    expect(c.hook).toBe('Where was this fought?');
  });

  it('does not claim a win when nothing was named', () => {
    const c = shareCardCopy({ ...base, battlesWon: 0, battleResults: [{ battleId: 5, correct: false, hintsUsed: 0, difficulty: 'easy' }] });
    expect(c.hook).toBe('Which battle is this?');
  });
});
