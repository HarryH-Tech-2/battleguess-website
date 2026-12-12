import type { Battle } from '../types';
import type { BattleDetails } from '../data/battleDetails';
import { battleSources } from '../data/battleSources';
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
  const date = battleSources[battle.id]?.date ?? (battle.year >= 1000 ? battle.year : formatYear(battle.year));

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
    answer: sentence(`${battle.location}, ${date}`),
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

// Outcomes that need more context than the short result in the fact box.
const context: Partial<Record<number, string>> = {
  39: 'At Qarqar in 853 BCE, a coalition of kingdoms halted the Assyrian advance in Syria. Assyrian records claim victory, but historians dispute the outcome.',
  53: 'Assyrian and Babylonian accounts disagree over the outcome at Halule in 691 BCE. Both sides claimed victory.',
  92: 'Both rulers died at the Battle of Kosovo in 1389. The Ottomans held the field, and Serbia subsequently became an Ottoman vassal.',
  100: 'Ottoman forces withdrew from Vienna in 1529 without capturing the city. The Habsburgs retained control of their capital.',
  133: 'The fourth Battle of Kawanakajima in 1561 ended without a clear winner. Both sides claimed victory.',
  172: 'Neither side won a decisive victory at Monmouth in 1778. The Continental Army held the field while the British continued towards New York.',
  180: 'The US Marine base at Khe Sanh survived a 77-day siege in 1968. American forces abandoned the base several months later.',
  181: 'The Tet Offensive in 1968 ended in a military defeat for the attackers but weakened public support for the Vietnam War in the United States.',
  221: 'At Vuelta de Obligado in 1845 the Anglo-French fleet forced a passage along the Paraná River. The cost of the operation helped Argentina resist the blockade.',
  223: 'The Chaco War began in 1932 over territory disputed by Bolivia and Paraguay. Paraguay controlled most of the disputed region when fighting ended in 1935.',
};

export function battleSummary(battle: Battle, outcome: string): string {
  const summary = battleSources[battle.id]?.summary ?? context[battle.id];
  if (summary) return summary;
  const date = battle.year >= 1000 ? battle.year : formatYear(battle.year);
  return outcome.replace(battle.name, battle.name + ' (' + date + ')')
    .replace(/; (.)/g, (_, letter: string) => '. ' + letter.toUpperCase());
}
