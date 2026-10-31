import type { Battle } from '../types';
import type { BattleDetails } from '../data/battleDetails';
import { formatYear, withArticle } from './battleHelpers';

export interface BattleFaq {
  question: string;
  answer: string;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const sentence = (s: string) => capitalize(s.trim()).replace(/\.?$/, '.');

/** "a" or "an" for the word that follows ("an Ottoman", "a Union"). */
function indefinite(next: string): string {
  return /^[aeio]/i.test(next) || /^u(?!ni|s)/i.test(next) ? 'an' : 'a';
}

/**
 * Results that name a winner ("decisive French victory; ...") read naturally
 * as "X was a decisive French victory". Draws, disputes and descriptive
 * outcomes ("the Marine base held ...") are answered as an outcome instead.
 */
function isVictory(result: string): boolean {
  const firstClause = result.split(';')[0];
  return /victory/i.test(firstClause) && !/^(disputed|inconclusive|tactically inconclusive)/i.test(result);
}

/** Splits "A vs B" into its two sides; undefined for anything else. */
function twoSides(text: string): [string, string] | undefined {
  const parts = text.split(/\s+vs\.?\s+/);
  return parts.length === 2 ? [parts[0].trim(), parts[1].trim()] : undefined;
}

/**
 * The questions people actually type about a battle, answered from the
 * page's own labelled facts. Only questions we hold an answer for are
 * included, so the visible Q&A and its FAQPage markup always match.
 */
export function buildBattleFaqs(battle: Battle, details?: BattleDetails): BattleFaq[] {
  const name = withArticle(battle.name);
  const Name = capitalize(name);
  const faqs: BattleFaq[] = [];

  if (details?.result) {
    const result = details.result.trim();
    faqs.push(
      isVictory(result)
        ? { question: `Who won ${name}?`, answer: `${Name} was ${indefinite(result)} ${result.replace(/\.?$/, '.')}` }
        : { question: `What was the outcome of ${name}?`, answer: sentence(result) },
    );
  }

  faqs.push({
    question: `When and where was ${name} fought?`,
    answer: `${Name} was fought in ${battle.year >= 1000 ? battle.year : formatYear(battle.year)} in ${battle.location}.`,
  });

  if (details?.belligerents) {
    faqs.push({
      question: `Who fought in ${name}?`,
      answer: sentence(details.belligerents.replace(/\s+vs\.?\s+/, ' fought against ')),
    });
  }

  if (details?.commanders) {
    const sides = twoSides(details.commanders);
    faqs.push({
      question: `Who were the commanders at ${name}?`,
      answer: sides
        ? `${sides[0]} on one side, and ${sides[1]} on the other.`
        : sentence(details.commanders),
    });
  }

  if (details?.casualties) {
    faqs.push({
      question: `How many casualties were there at ${name}?`,
      answer: `Estimates vary, but a commonly cited figure is ${details.casualties.trim().replace(/\.?$/, '.')}`,
    });
  }

  return faqs;
}
