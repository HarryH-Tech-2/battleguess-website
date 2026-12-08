// JPEG copies of each battle image for share preview cards. The card
// renderer (api/og.ts, @vercel/og) cannot read WebP, so it loads these.
// Output: public/og-thumbs/battle-<id>.jpg (200x150) and battle-<id>-lg.jpg
// (580x630, the right half of the link preview). Gitignored; rebuilt each build,
// skipping files that are newer than their source.
import { readdirSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const src = 'public/battles';
const out = 'public/og-thumbs';
mkdirSync(out, { recursive: true });

const files = readdirSync(src).filter(f => /^battle-\d+\.webp$/.test(f));
let made = 0;
const sizes = [
  { suffix: '', w: 200, h: 150, q: 72 },
  { suffix: '-lg', w: 580, h: 630, q: 70 },
];
for (const f of files) {
  for (const { suffix, w, h, q } of sizes) {
    const dest = join(out, f.replace('.webp', `${suffix}.jpg`));
    if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(join(src, f)).mtimeMs) continue;
    await sharp(join(src, f)).resize(w, h, { fit: 'cover' }).jpeg({ quality: q, mozjpeg: true }).toFile(dest);
    made++;
  }
}
console.log(`og-thumbs: ${made} written, ${files.length * sizes.length - made} up to date`);
