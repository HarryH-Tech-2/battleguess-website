// Regenerate battle images via the Nano Banana 2 API (nanobananaapi.ai).
//
// Same miniature 3D diorama style as the current set (see buildPrompt), same
// staging/promote workflow as regenerate-battle-images.mjs.
//
// Modes:
//   node scripts/regenerate-battle-images-nb.mjs                 dry-run (no API calls)
//   node scripts/regenerate-battle-images-nb.mjs --test [N]      regenerate N test battles (default 5) -> _staging/
//   node scripts/regenerate-battle-images-nb.mjs --ids 1,5,11    regenerate specific battle ids   -> _staging/
//   node scripts/regenerate-battle-images-nb.mjs --all           regenerate all battles          -> _staging/
//   node scripts/regenerate-battle-images-nb.mjs --promote       backup + move _staging/ into public/battles/
//   node scripts/regenerate-battle-images-nb.mjs --credits       print remaining credits
//   NB_MODEL=v1 ...                                              use the original Nano Banana model instead of v2
//   --print-labels                                               print the label texts each battle would use (free)
//   --labeled                                                    isometric style with labelled people/scenes -> _staging-labeled/
//                                                                (per-battle fixes: scripts/battle-image-notes.json)
//
// Requires NANOBANANA_API_KEY in .env.local (or .env).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const BATTLES_DIR = path.join(ROOT, 'public', 'battles');
const LABELED = process.argv.includes('--labeled');
const STAGING_DIR = path.join(BATTLES_DIR, LABELED ? '_staging-labeled' : '_staging');
const API = 'https://api.nanobananaapi.ai/api/v1';
const OUT_SIZE = 1024;
const WEBP_QUALITY = 85;
const CONCURRENCY = Number(process.env.NB_CONCURRENCY) || 4;
const RETRIES = 2;
const POLL_MS = 4000;
const TASK_TIMEOUT_MS = 240_000;

const TEST_NAMES = ['Thermopylae', 'Hastings', 'Sekigahara', 'Waterloo', 'Stalingrad'];

// --- env loading ------------------------------------------------------------

function loadEnv(filename) {
  const p = path.join(ROOT, filename);
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    if (process.env[key]) continue;
    process.env[key] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
}
loadEnv('.env.local');
loadEnv('.env');

// --- battle parsing ---------------------------------------------------------

function parseAllBattles() {
  const dir = path.join(ROOT, 'src', 'data', 'battles');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'index.ts');
  const battles = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(dir, file), 'utf-8');
    const re = /id:\s*(\d+),[\s\S]*?name:\s*"([^"]+)"[\s\S]*?year:\s*(-?\d+),[\s\S]*?location:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      battles.push({ id: +m[1], name: m[2], year: +m[3], location: m[4] });
    }
  }
  battles.sort((a, b) => a.id - b.id);
  return battles;
}

const formatYear = y => (y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`);

// Keep the look of the current set: a clean miniature 3D diorama on a plain
// backdrop, soft PBR materials, gentle lighting, no text.
const buildPrompt = b =>
  `A clear miniature 3D cartoon diorama of the ${b.name} (${formatYear(b.year)}, ${b.location}), ` +
  `built on a plain white square platform and photographed against a soft, plain light-grey ` +
  `studio backdrop. Feature the battle's most iconic landmarks, terrain and architecture, with ` +
  `tiny soldiers, equipment and elements of the fighting appropriate to the period. Soft, refined ` +
  `textures with realistic PBR materials, gentle lifelike lighting and shadows, an immersive ` +
  `atmospheric mood, and a clean, minimalistic composition. Open-air model with no glass case, ` +
  `no display box, no frame. No text, no labels, no captions, no watermark.`;

// Alternative style: isometric miniature with a few labelled people and scenes.
// Players guess the battle's name from this image, so the facts fed to the
// model have the battle's name redacted and the image must never spell it out.
// Per-battle corrections found during review live in battle-image-notes.json.
const NOTES_PATH = path.join(__dirname, 'battle-image-notes.json');
const NOTES = fs.existsSync(NOTES_PATH) ? JSON.parse(fs.readFileSync(NOTES_PATH, 'utf-8')) : {};

let factsById = null;
async function loadFacts() {
  if (factsById) return factsById;
  factsById = {};
  const dir = path.join(ROOT, 'src', 'data', 'battles');
  const { battleDetails } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'battleDetails.ts')).href);
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'index.ts')) {
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    for (const list of Object.values(mod)) {
      for (const b of list) factsById[b.id] = { ...b, details: battleDetails[b.id] };
    }
  }
  // Later duplicate entries (e.g. a second Battle of Kadesh) have no details of
  // their own; borrow them from the first battle with the same base name.
  const base = n => n.replace(/\s*\(.*\)$/, '').replace(/^Fall of Constantinople$/, 'Siege of Constantinople');
  for (const f of Object.values(factsById)) {
    if (f.details) continue;
    const twin = Object.values(factsById).find(o => o.details && base(o.name) === base(f.name));
    if (twin) f.details = twin.details;
  }
  return factsById;
}

const GENERIC = /^(battle|battles|siege|of|the|first|second|third|fourth|and|at|in|on)$/i;
function spoilerTerms(b) {
  const phrases = new Map();
  for (const a of [b.name, ...(b.acceptedAnswers || [])]) {
    const core = a.split(/\s+/).filter(w => !GENERIC.test(w)).join(' ').trim();
    if (core.length >= 3 && !phrases.has(core.toLowerCase())) phrases.set(core.toLowerCase(), core);
  }
  return [...phrases.values()].sort((x, y) => y.length - x.length);
}

function redact(text, terms) {
  let out = text;
  for (const t of terms.filter(t => !/\d/.test(t))) {
    const re = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    out = out.replace(re, 'this battlefield');
  }
  return out;
}

// Turn "A and B vs C, Duke of X" into exact label texts, at most two per side.
// Diacritics are stripped because the model garbles them in bold capitals.
const TITLE_AFTER_COMMA = /^(duke|duc|earl|constable|count|prince|king|marquis|lord)\b/i;
// Hand-written labels where the commanders field does not parse into names.
const LABEL_OVERRIDES = {
  13: ['GEORGY ZHUKOV', 'ERICH VON MANSTEIN'],
  181: ['VO NGUYEN GIAP', 'WILLIAM WESTMORELAND'],
  190: ['ALEXANDER VANDEGRIFT', 'HARUKICHI HYAKUTAKE'],
  127: ['SAMURAI DEFENDERS', 'MONGOL-YUAN INVADERS'],
  // Religious figures are not depicted; label the sides instead.
  96: ['MUSLIMS OF MEDINA', 'QURAYSH OF MECCA'],
  108: ['UMAYYAD ARMY', "HUSAYN'S COMPANIONS"],
};
function commanderLabels(commanders, terms, id) {
  if (LABEL_OVERRIDES[id]) return LABEL_OVERRIDES[id];
  if (!commanders) return [];
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0142/g, 'l').replace(/\u0141/g, 'L')
    .replace(/\s*\([^)]*\)/g, '').trim();
  const sides = plain(commanders).split(/\s+vs\.?\s+/i).map(side => {
    const names = [];
    for (const chunk of side.split(/\s+and\s+|,\s*with\s+|\s+with\s+/i)) {
      for (const [i, part] of chunk.split(/,\s*/).entries()) {
        const p = part.trim();
        if (!p) continue;
        if (i > 0 && TITLE_AFTER_COMMA.test(p)) names[names.length - 1] += `, ${p}`;
        else names.push(p);
      }
    }
    return names.filter(n => n && !terms.some(t => n.toLowerCase().includes(t.toLowerCase())));
  });
  return sides.flatMap(names => names.slice(0, 2)).map(n => n.toUpperCase());
}

function buildLabeledPrompt(b, f) {
  const terms = spoilerTerms(f);
  const d = f.details;
  const facts = [
    d?.belligerents && `Sides: ${d.belligerents}.`,
    d?.commanders && `Commanders: ${d.commanders}.`,
    d?.result && `Result: ${d.result}`,
    f.description,
  ].filter(Boolean).join(' ');
  const note = NOTES[b.id] ? ` Important corrections: ${NOTES[b.id]}` : '';
  const labels = commanderLabels(d?.commanders, terms, b.id);
  const labelRule = labels.length >= 2
    ? `Use EXACTLY these ${labels.length} labels and no other text at all: ${labels.map(l => `"${l}"`).join(', ')}. ` +
      `Spell each one letter-for-letter as given, use each label once only, and place each tag directly above ` +
      `that commander, standing among his own army.`
    : `Use 2 or 3 labels only: ${labels.length ? `"${labels[0]}" above that leader, plus ` : ''}short names of the ` +
      `opposing sides taken word-for-word from the facts above, each used once only, placed above that side's troops.`;
  return (
    `Present a clear, 45° top-down isometric miniature 3D cartoon scene of the ${b.name} ` +
    `(${formatYear(b.year)}, ${b.location}). Use soft, refined textures with realistic PBR materials ` +
    `and gentle, lifelike lighting and shadows. Use a clean, minimalistic composition with a soft, ` +
    `solid-colored background. Accurately label a few famous people in the battle. ` +
    `Square 1080x1080 dimension. The whole scene sits on one square diorama tile with visible earth ` +
    `sides, showing the battle's real terrain and landmarks, and fills most of the frame.

` +
    `Historical facts to base the scene on: ${redact(facts, terms)}

` +
    `Labels: small tags in clear, bold English capitals, with no long pointer lines. ${labelRule} ` +
    `Do not label terrain, seas, rivers, beaches, mountains, towns, buildings, units or events: the ` +
    `ground, water and sky carry no writing at all, and banners never show letters. This is a model, ` +
    `not a map: add no map labels, legend, compass or place names. ` +
    (b.year < 1800
      ? `Show NO national flags of any kind; each side carries only plain single-colour banners or ` +
        `simple heraldic emblems of ${formatYear(b.year)}. ` +
        (b.year < 1770 ? `Never draw a star, a crescent with a star, a rising sun, a taegeuk or stripes on any flag. ` : '')
      : `Any flags must be the exact versions in use in ${b.year}. `) +
    `Show each side in period-accurate uniforms, weapons and ships for ${formatYear(b.year)}, with ` +
    `no weapon invented after that year. Do NOT include a title, nameplate, plaque ` +
    `or caption, and never write the battle's name, its year, or any of these words anywhere in the ` +
    `image: ${terms.map(t => `"${t}"`).join(', ')}.${note}`
  );
}

const promptFor = async b => (LABELED ? buildLabeledPrompt(b, (await loadFacts())[b.id]) : buildPrompt(b));

// --- API --------------------------------------------------------------------

function headers(key) {
  return { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
}

async function getCredits(key) {
  const res = await fetch(`${API}/common/credit`, { headers: headers(key) });
  const json = await res.json();
  if (json.code !== 200) throw new Error(`credits: ${json.msg}`);
  return json.data;
}

// MODEL 'v2' = Nano Banana 2 (generate-2, 8 credits/image at 1K as of 2026-09-26).
// MODEL 'v1' = original Nano Banana (generate, Gemini 2.5 Flash Image).
const MODEL = process.env.NB_MODEL || 'v2';

async function createTask(prompt, key) {
  const v1 = MODEL === 'v1';
  const res = await fetch(`${API}/nanobanana/${v1 ? 'generate' : 'generate-2'}`, {
    method: 'POST',
    headers: headers(key),
    body: JSON.stringify(v1
      ? { prompt, type: 'TEXTTOIAMGE', numImages: 1, image_size: '1:1', callBackUrl: 'https://battleguess.app/api/nb-callback' }
      : { prompt, imageUrls: [], aspectRatio: '1:1', resolution: '1K', outputFormat: 'png' }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.code !== 200 || !json.data?.taskId) {
    throw new Error(`createTask ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
  }
  return json.data.taskId;
}

async function waitForTask(taskId, key) {
  const deadline = Date.now() + TASK_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const res = await fetch(`${API}/nanobanana/record-info?taskId=${encodeURIComponent(taskId)}`, {
      headers: headers(key),
    });
    const json = await res.json().catch(() => ({}));
    const d = json.data;
    if (d && d.successFlag === 1) {
      const url = d.response?.resultImageUrl || d.response?.originImageUrl;
      if (!url) throw new Error('task succeeded but returned no image url');
      return url;
    }
    if (d && (d.successFlag === 2 || d.successFlag === 3)) {
      throw new Error(`task failed: ${d.errorMessage || d.errorCode || 'unknown'}`);
    }
    await new Promise(r => setTimeout(r, POLL_MS));
  }
  throw new Error('task timed out');
}

async function downloadToWebp(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const out = await sharp(buf)
    .resize(OUT_SIZE, OUT_SIZE, { fit: 'cover', withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  fs.writeFileSync(destPath, out);
  return out.length;
}

async function withRetry(fn) {
  let lastErr;
  for (let i = 0; i <= RETRIES; i++) {
    try { return await fn(); }
    catch (e) {
      lastErr = e;
      if (i < RETRIES) await new Promise(r => setTimeout(r, (i + 1) * 3000));
    }
  }
  throw lastErr;
}

async function pool(items, n, worker) {
  const results = new Array(items.length);
  let idx = 0;
  const lanes = Array(n).fill(0).map(async () => {
    while (true) {
      const i = idx++;
      if (i >= items.length) return;
      try { results[i] = { ok: true, item: items[i], result: await worker(items[i]) }; }
      catch (e) { results[i] = { ok: false, item: items[i], error: e.message }; }
    }
  });
  await Promise.all(lanes);
  return results;
}

// --- modes ------------------------------------------------------------------

function pickTestBattles(all, n) {
  const picked = [];
  for (const name of TEST_NAMES.slice(0, n)) {
    const b = all.find(x => x.name.toLowerCase().includes(name.toLowerCase()));
    if (b) picked.push(b);
    else console.warn(`  warn: no battle matched "${name}"`);
  }
  return picked;
}

async function runGenerate(mode, opts) {
  const key = process.env.NANOBANANA_API_KEY;
  const all = parseAllBattles();
  let battles = all;
  if (mode === 'test') battles = pickTestBattles(all, opts.testCount);
  if (mode === 'ids') battles = all.filter(b => opts.ids.includes(b.id));

  if (mode === 'dry') {
    console.log(`\nDRY RUN: no API calls, no cost.\n`);
    console.log(`Parsed ${all.length} battles from src/data/battles/*.ts`);
    console.log(`Would generate: ${battles.length} images\n`);
    for (const b of battles.slice(0, 2)) {
      console.log(`  [${b.id}] ${b.name}\n  ${await promptFor(b)}\n`);
    }
    console.log(`Run with --test [N], --ids a,b,c or --all.`);
    return;
  }

  if (!key) {
    console.error('ERROR: NANOBANANA_API_KEY not set in .env.local');
    process.exit(1);
  }

  const creditsBefore = await getCredits(key);
  fs.mkdirSync(STAGING_DIR, { recursive: true });
  console.log(`\nMode: ${mode}   Battles: ${battles.length}   Credits: ${creditsBefore}   Staging: ${STAGING_DIR}\n`);

  // Resume: skip battles whose staging file already exists
  const todo = battles.filter(b => !fs.existsSync(path.join(STAGING_DIR, `battle-${b.id}.webp`)));
  const skipped = battles.length - todo.length;
  if (skipped) console.log(`Skipping ${skipped} already in staging.\n`);

  let done = 0, failed = 0;
  const results = await pool(todo, CONCURRENCY, async (b) => {
    const dest = path.join(STAGING_DIR, `battle-${b.id}.webp`);
    const url = await withRetry(async () => {
      const taskId = await createTask(await promptFor(b), key);
      return waitForTask(taskId, key);
    });
    const bytes = await withRetry(() => downloadToWebp(url, dest));
    done++;
    console.log(`  [${done}/${todo.length}] battle-${b.id}.webp  ${(bytes / 1024).toFixed(0)} KB  (${b.name})`);
    return url;
  });

  for (const r of results) {
    if (!r.ok) {
      failed++;
      console.error(`  FAIL battle-${r.item.id} (${r.item.name}): ${r.error}`);
    }
  }

  const creditsAfter = await getCredits(key).catch(() => null);
  console.log(`\nDone. Success: ${done}   Failed: ${failed}`);
  if (creditsAfter !== null) {
    const used = creditsBefore - creditsAfter;
    console.log(`Credits: ${creditsBefore} -> ${creditsAfter} (used ${used}, ${done ? (used / done).toFixed(2) : '?'} per image)`);
  }
  if (failed === 0) {
    console.log(`Next: review images in _staging/, then run --promote.`);
  } else {
    console.log(`Re-run the same command to retry failed battles (resumable).`);
  }
}

async function runPromote() {
  if (!fs.existsSync(STAGING_DIR)) {
    console.error(`ERROR: no staging directory at ${STAGING_DIR}`);
    process.exit(1);
  }
  const staged = fs.readdirSync(STAGING_DIR).filter(f => /^battle-\d+\.webp$/.test(f));
  if (staged.length === 0) {
    console.error(`ERROR: staging dir is empty`);
    process.exit(1);
  }
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const backup = path.join(BATTLES_DIR, `_backup-${stamp}`);
  fs.mkdirSync(backup, { recursive: true });

  let backedUp = 0, moved = 0;
  for (const fname of staged) {
    const live = path.join(BATTLES_DIR, fname);
    if (fs.existsSync(live)) {
      fs.copyFileSync(live, path.join(backup, fname));
      backedUp++;
    }
    fs.renameSync(path.join(STAGING_DIR, fname), live);
    moved++;
  }
  console.log(`Backed up ${backedUp} originals to ${backup}`);
  console.log(`Moved ${moved} new images into ${BATTLES_DIR}`);
}

// --- entry ------------------------------------------------------------------

const args = process.argv.slice(2);
const argAfter = flag => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : undefined;
};
const opts = {
  testCount: Number(argAfter('--test') || 5),
  ids: (argAfter('--ids') || '').split(',').map(Number).filter(Boolean),
};
const mode = args.includes('--all') ? 'all'
           : args.includes('--ids') ? 'ids'
           : args.includes('--test') ? 'test'
           : 'dry';

try {
  if (args.includes('--print-labels')) {
    const facts = await loadFacts();
    for (const b of parseAllBattles()) {
      const f = facts[b.id];
      console.log(b.id, b.name, '->', commanderLabels(f.details?.commanders, spoilerTerms(f), b.id).join(' | ') || '(sides only)');
    }
  } else if (args.includes('--credits')) {
    console.log(`Credits: ${await getCredits(process.env.NANOBANANA_API_KEY)}`);
  } else if (args.includes('--promote')) {
    await runPromote();
  } else {
    await runGenerate(mode, opts);
  }
} catch (e) {
  console.error(`ERROR: ${e.message}`);
  process.exit(1);
}
