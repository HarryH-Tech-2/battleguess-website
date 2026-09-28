import { describe, expect, it } from 'vitest';
import { allBattles } from '../data/battles';
import { battleDetails } from '../data/battleDetails';
import { battleMetaDescription, battleSeoTitle } from './battleHelpers';

describe('battle SEO copy', () => {
  it('keeps every title within 60 characters and includes the year', () => {
    for (const b of allBattles) {
      const title = battleSeoTitle(b, !!battleDetails[b.id]?.result);
      expect(title.length, title).toBeLessThanOrEqual(60);
      expect(title).toContain(String(Math.abs(b.year)));
    }
  });

  it('promises who won only when the result is known', () => {
    const withResult = allBattles.find(b => battleDetails[b.id]?.result)!;
    const withoutResult = allBattles.find(b => !battleDetails[b.id])!;
    expect(battleSeoTitle(withResult, true)).toMatch(/Who Won|Key Facts|\)$/);
    if (withoutResult) expect(battleSeoTitle(withoutResult, false)).not.toContain('Who Won');
  });

  it('keeps every meta description within 160 characters, answer first', () => {
    for (const b of allBattles) {
      const d = battleMetaDescription(b, battleDetails[b.id]);
      expect(d.length, d).toBeLessThanOrEqual(160);
      expect(d).toMatch(/was fought in/);
    }
  });
});
