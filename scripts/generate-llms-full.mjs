// Build-time generator for public/llms-full.txt
// Run with: node scripts/generate-llms-full.mjs
//
// llms.txt is a short index for language models. llms-full.txt is the
// expanded companion: the whole battle encyclopedia in plain Markdown so an
// answer engine can ingest every battle summary in one fetch instead of
// crawling 225 HTML pages.

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const BASE_URL = 'https://battleguess.app';

const ERA_NAMES = {
  'ancient-egypt-mesopotamia': 'Ancient Egypt & Mesopotamia',
  'ancient-greece-rome': 'Ancient Greece & Rome',
  'medieval-europe': 'Medieval Europe',
  'ottoman-islamic': 'Ottoman & Islamic Empires',
  'east-asia': 'East Asia',
  'colonial-napoleonic': 'Colonial & Napoleonic Era',
  'american-wars': 'American Wars',
  'world-wars': 'World Wars',
  'south-america': 'South America',
};

import { canonicalBattles } from './read-battles.mjs';
import { getBattleSlug as slug } from '../src/utils/battleSlug.ts';
import { battleSources } from '../src/data/battleSources.ts';
import { battleDetails, wikipediaUrl } from '../src/data/battleDetails.ts';
import { battleFacts } from '../src/data/battleFacts.ts';

function formatYear(y) {
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

function generate() {
  const facts = battleFacts;
  const battles = [...canonicalBattles.values()].map(b => ({ ...b, civ: b.civilization }));
  const eraCount = new Set(battles.map(b => b.civ)).size;

  const lines = [];
  lines.push('# BattleGuess: full battle encyclopedia');
  lines.push('');
  lines.push(
    `> BattleGuess (${BASE_URL}) is a free browser-based military history quiz game. ` +
      `This file lists all ${battles.length} battles in its encyclopedia across ${eraCount} eras, ` +
      'with the date, location, a short account of what happened and why it mattered, and one lesser-known fact. ' +
      'Each entry links to its page on battleguess.app and to the matching Wikipedia article.'
  );
  lines.push('');
  lines.push('Dates before the Common Era are written BCE. Each battle page on the site carries the same text, ' +
    'a Quick Facts box and links to related battles and themed collections. ' +
    `Short index: ${BASE_URL}/llms.txt. Sitemap: ${BASE_URL}/sitemap.xml.`);
  lines.push('');

  for (const civ of Object.keys(ERA_NAMES)) {
    const eraBattles = battles.filter(b => b.civ === civ).sort((a, b) => a.year - b.year);
    if (eraBattles.length === 0) continue;
    lines.push(`## ${ERA_NAMES[civ]} (${eraBattles.length} battles)`);
    lines.push('');
    for (const b of eraBattles) {
      const wiki = wikipediaUrl(b, battleDetails[b.id]);
      const source = battleSources[b.id];
      lines.push(`### ${b.name} (${formatYear(b.year)})`);
      lines.push('');
      lines.push(`- Year: ${formatYear(b.year)}`);
      lines.push(`- Location: ${b.location}`);
      lines.push(`- Era: ${ERA_NAMES[civ]}`);
      if (b.difficulty) lines.push(`- Quiz difficulty: ${b.difficulty}`);
      lines.push(`- Page: ${BASE_URL}/battles/${slug(b)}`);
      lines.push(`- Further reading: ${wiki}`);
      lines.push('');
      if (source) lines.push(source.summary, '', source.publisher + ' · ' + source.url, '');
      lines.push(b.description);
      if (facts[b.id]) {
        lines.push('');
        lines.push(`Did you know? ${facts[b.id]}`);
      }
      lines.push('');
    }
  }

  const out = lines.join('\n') + '\n';
  writeFileSync(resolve(rootDir, 'public/llms-full.txt'), out, 'utf-8');
  console.log(`llms-full.txt generated with ${battles.length} battles (${(out.length / 1024).toFixed(0)} KB)`);
}

generate();
