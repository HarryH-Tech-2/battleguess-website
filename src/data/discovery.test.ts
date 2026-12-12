import { describe, expect, it } from 'vitest';
import { allBattles, getBattleById, getCanonicalBattleByName } from './battles';
import { battleImages } from './battleImages';
import { battleDetails } from './battleDetails';
import { battleSources } from './battleSources';
import { guides, getGuideBySlug } from './guides';
import { quizzes, quizForGuide } from './quizzes';
import { translatedGuides, isTranslated, languagePath } from './localizedRoutes';
import { comparisons } from './guideComparisons';
import { getBattleSlug } from '../utils/battleSlug';
import { buildBattleFaqs, battleSummary } from '../utils/battleFaqs';

describe('discovery pages', () => {
  it('uses a single ASCII URL for each accented name', () => {
    expect(getBattleSlug(getBattleById(21)!)).toBe('21-battle-of-crecy');
    expect(getBattleSlug(getBattleById(91)!)).toBe('91-siege-of-orleans');
    expect(getBattleSlug({ id: 91, name: 'Siege of Orle\u0301ans' })).toBe('91-siege-of-orleans');
  });

  it('only introduces questions covered in each article', () => {
    for (const g of guides) {
      const q = quizForGuide(g.slug, g.relatedBattleIds, g.title);
      expect(q.ids.length, g.slug).toBeGreaterThanOrEqual(3);
      expect(q.ids.every(id => g.relatedBattleIds.includes(id)), g.slug).toBe(true);
    }
  });

  it('always offers distinct, illustrated answers and a matching study guide', () => {
    expect(new Set(quizzes.map(q => q.slug)).size).toBe(quizzes.length);
    const embedded = guides.map(g => quizForGuide(g.slug, g.relatedBattleIds, g.title));
    for (const q of [...quizzes, ...embedded]) {
      expect(getGuideBySlug(q.guide)).toBeDefined();
      const answers = q.ids.map(id => {
        const b = getBattleById(id)!;
        expect(battleImages[id]).toBeTruthy();
        expect(getCanonicalBattleByName(b.name)?.id, q.slug).toBe(id);
        return q.year ? b.year : b.name;
      });
      expect(new Set(answers).size, q.slug).toBe(q.ids.length);
    }
  });

  it('gives every canonical battle a summary and a direct reference', () => {
    for (const battle of allBattles) {
      if (getCanonicalBattleByName(battle.name)?.id !== battle.id) continue;
      const source = battleSources[battle.id];
      const details = battleDetails[battle.id];
      expect(source?.url ?? details.wikipedia, battle.name).toBeTruthy();
      const faqs = buildBattleFaqs(battle, details);
      const text = battleSummary(battle, faqs[0].answer);
      expect(text, battle.name).not.toMatch(/undefined|between .* vs |[;]|\bvs\b/);
      expect(source?.date ?? text, battle.name).toMatch(/\d/);
      if (source) {
        expect(source.url).toMatch(/^https:\/\//);
        expect(faqs[1].answer).toContain(source.date);
      }
    }
  });

  it('publishes only the supported guide editions', () => {
    expect(Object.keys(comparisons).sort()).toEqual([...translatedGuides].sort());
    for (const slug of translatedGuides) {
      expect(isTranslated('/guides/' + slug)).toBe(true);
      expect(getGuideBySlug(slug)).toBeDefined();
    }
    expect(isTranslated('/guides/untranslated')).toBe(false);
    expect(languagePath('/', 'fr')).toBe('/fr');
    expect(languagePath('/?mode=map', 'es')).toBe('/es?mode=map');
  });
});
