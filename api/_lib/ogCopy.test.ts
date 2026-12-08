import { describe, expect, it } from 'vitest';
import { ogCopy, DEFAULT_HERO_ID } from './ogCopy';
import type { ShareCode } from './shareCode';

const run: ShareCode = { t: 'run', b: [5, 12, 145, 1], s: 1240, c: 2, n: 'Sam', m: 'ryg' };

describe('link preview copy', () => {
  it('challenges with the mystery battle the sharer named cleanly', () => {
    const c = ogCopy(run);
    expect(c.kicker).toBe('SAM CHALLENGES YOU');
    expect(c.headline).toBe('Which battle is this?');
    expect(c.sub).toBe('Sam named it. Your turn.');
    expect(c.big).toBe('2/4');
    expect(c.heroId).toBe(145);
  });

  it('falls back to a hinted win, then the first battle', () => {
    expect(ogCopy({ ...run, m: 'ryr' }).heroId).toBe(12);
    expect(ogCopy({ ...run, m: 'rrr', c: 0 }).heroId).toBe(5);
    expect(ogCopy({ ...run, m: '' }).heroId).toBe(5);
  });

  it('does not claim a win when nothing was named', () => {
    expect(ogCopy({ ...run, m: 'rrrr', c: 0 }).sub).toBe('Sam was stumped. Can you name it?');
  });

  it('daily and map wording', () => {
    expect(ogCopy({ ...run, t: 'daily', k: 214 }).kicker).toBe('DAILY CHALLENGE #214');
    const m = ogCopy({ ...run, t: 'map', s: 18420 });
    expect(m.headline).toBe('Where was this fought?');
    expect(m.big).toBe('18,420');
  });

  it('has a generic card for a missing code', () => {
    expect(ogCopy(null).heroId).toBe(DEFAULT_HERO_ID);
    expect(ogCopy(null).pill).toBe('Play free at battleguess.app');
  });

  it('strips characters the card font cannot draw', () => {
    expect(ogCopy({ ...run, n: '张伟' }).kicker).toBe('A FRIEND CHALLENGES YOU');
  });
});
