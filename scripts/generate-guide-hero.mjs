// Generate a 16:9 painterly hero image for a guide via Nano Banana 2.
//
//   node scripts/generate-guide-hero.mjs public/guides/<name>.webp "<prompt>"
//
// Writes a 1024px-wide WebP. Requires NANOBANANA_API_KEY in .env.local.
// Cost as of 2026-09-26: 8 credits per 1K image.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['.env.local', '.env']) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
}
const key = process.env.NANOBANANA_API_KEY;
if (!key) { console.error('NANOBANANA_API_KEY not set'); process.exit(1); }

const API = 'https://api.nanobananaapi.ai/api/v1';
const H = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const [out, prompt] = process.argv.slice(2);
if (!out || !prompt) { console.error('usage: node scripts/generate-guide-hero.mjs <out.webp> "<prompt>"'); process.exit(1); }

const c = await fetch(`${API}/nanobanana/generate-2`, {
  method: 'POST',
  headers: H,
  body: JSON.stringify({ prompt, imageUrls: [], aspectRatio: '16:9', resolution: '1K', outputFormat: 'png' }),
}).then(r => r.json());
if (c.code !== 200) throw new Error(JSON.stringify(c));
const id = c.data.taskId;

let url;
for (let i = 0; i < 60; i++) {
  await new Promise(r => setTimeout(r, 4000));
  const j = await fetch(`${API}/nanobanana/record-info?taskId=${encodeURIComponent(id)}`, { headers: H }).then(r => r.json());
  if (j.data?.successFlag === 1) { url = j.data.response.resultImageUrl || j.data.response.originImageUrl; break; }
  if (j.data?.successFlag >= 2) throw new Error(j.data.errorMessage || 'generation failed');
}
if (!url) throw new Error('timed out');

const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
const webp = await sharp(buf).resize(1024, null, { withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
fs.writeFileSync(path.resolve(ROOT, out), webp);
const m = await sharp(webp).metadata();
console.log(`${out}  ${m.width}x${m.height}  ${(webp.length / 1024).toFixed(0)} KB`);
