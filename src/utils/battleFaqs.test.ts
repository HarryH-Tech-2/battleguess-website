import { describe, expect, it } from 'vitest';
import { allBattles, getBattleById } from '../data/battles';
import { battleDetails } from '../data/battleDetails';
import { buildBattleFaqs } from './battleFaqs';

describe('buildBattleFaqs', () => {
  it('answers who won for a clear victory', () => {
    const faqs = buildBattleFaqs(getBattleById(1)!, battleDetails[1]);
    expect(faqs[0].question).toBe('Who won the Battle of Waterloo?');
    expect(faqs[0].answer).toMatch(/^The Battle of Waterloo was a decisive Coalition victory/);
  });

  it('asks for the outcome, not the winner, when the result is a draw', () => {
    const jutland = allBattles.find(b => b.name === 'Battle of Jutland')!;
    const faqs = buildBattleFaqs(jutland, battleDetails[jutland.id]);
    expect(faqs[0].question).toMatch(/^What was the outcome/);
  });

  it('produces clean sentences for every battle', () => {
    for (const b of allBattles) {
      const faqs = buildBattleFaqs(b, battleDetails[b.id]);
      expect(faqs.length).toBeGreaterThanOrEqual(1);
      for (const f of faqs) {
        expect(f.question, f.question).toMatch(/\?$/);
        expect(f.answer, f.answer).toMatch(/^[\p{Lu}0-9"“]/u);
        expect(f.answer, f.answer).toMatch(/[.!]$/);
        expect(f.answer).not.toMatch(/\.\.$| a [AEIO]|undefined/);
      }
    }
  });
});
