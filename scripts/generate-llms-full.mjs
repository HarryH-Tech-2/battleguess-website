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

const battleFiles = [
  'ancientEgyptMesopotamia',
  'ancientGreeceRome',
  'medievalEurope',
  'ottomanIslamic',
  'eastAsia',
  'colonialNapoleonic',
  'americanWars',
  'worldWars',
  'southAmerica',
];

function unquote(raw) {
  // Battle fields are plain string literals; unescape the common sequences.
  return raw.replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/\\n/g, ' ');
}

function parseBattles() {
  const battles = [];
  for (const file of battleFiles) {
    const src = readFileSync(resolve(rootDir, `src/data/battles/${file}.ts`), 'utf-8');
    const objects = src.split(/\n\s*\{\s*\n\s*id:/).slice(1);
    let parsed = 0;
    for (const chunk of objects) {
      const body = 'id:' + chunk;
      const id = Number(/id:\s*(\d+)/.exec(body)?.[1]);
      const name = /name:\s*"((?:[^"\\]|\\.)*)"/.exec(body)?.[1];
      const civ = /civilization:\s*['"]([^'"]+)['"]/.exec(body)?.[1];
      const year = Number(/year:\s*(-?\d+)/.exec(body)?.[1]);
      const location = /location:\s*"((?:[^"\\]|\\.)*)"/.exec(body)?.[1];
      const description = /description:\s*"((?:[^"\\]|\\.)*)"/.exec(body)?.[1];
      const difficulty = /difficulty:\s*"([a-z]+)"/.exec(body)?.[1];
      if (!id || !name || !civ || Number.isNaN(year) || !description) continue;
      parsed++;
      battles.push({
        id,
        name: unquote(name),
        civ,
        year,
        location: unquote(location ?? ''),
        description: unquote(description),
        difficulty,
      });
    }
    if (parsed !== objects.length) {
      console.warn(`  ${file}: parsed ${parsed} of ${objects.length} battle objects`);
    }
  }
  return battles;
}

function parseFacts() {
  const src = readFileSync(resolve(rootDir, 'src/data/battleFacts.ts'), 'utf-8');
  const facts = {};
  for (const m of src.matchAll(/^\s*(\d+):\s*"((?:[^"\\]|\\.)*)"/gm)) {
    facts[Number(m[1])] = unquote(m[2]);
  }
  return facts;
}

function slug(b) {
  return `${b.id}-${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '')}`;
}

function formatYear(y) {
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

function generate() {
  const facts = parseFacts();
  const all = parseBattles();

  // Canonical battle per name (lowest id), like the sitemap and encyclopedia.
  const byName = new Map();
  for (const b of all) {
    const key = b.name.toLowerCase();
    if (!byName.has(key) || byName.get(key).id > b.id) byName.set(key, b);
  }
  const battles = [...byName.values()];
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
      const wiki = `https://en.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(b.name)}`;
      lines.push(`### ${b.name} (${formatYear(b.year)})`);
      lines.push('');
      lines.push(`- Year: ${formatYear(b.year)}`);
      lines.push(`- Location: ${b.location}`);
      lines.push(`- Era: ${ERA_NAMES[civ]}`);
      if (b.difficulty) lines.push(`- Quiz difficulty: ${b.difficulty}`);
      lines.push(`- Page: ${BASE_URL}/battles/${slug(b)}`);
      lines.push(`- Further reading: ${wiki}`);
      lines.push('');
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
