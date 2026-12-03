// Small JPEG copies of each battle image for share preview cards. The card
// renderer (api/og.ts, @vercel/og) cannot read WebP, so it loads these.
// Output: public/og-thumbs/battle-<id>.jpg (gitignored; rebuilt each build,
// skipping thumbs that are newer than their source).
import { readdirSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const src = 'public/battles';
const out = 'public/og-thumbs';
mkdirSync(out, { recursive: true });

const files = readdirSync(src).filter(f => /^battle-\d+\.webp$/.test(f));
let made = 0;
for (const f of files) {
  const dest = join(out, f.replace('.webp', '.jpg'));
  if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(join(src, f)).mtimeMs) continue;
  await sharp(join(src, f)).resize(200, 150, { fit: 'cover' }).jpeg({ quality: 72, mozjpeg: true }).toFile(dest);
  made++;
}
console.log(`og-thumbs: ${made} written, ${files.length - made} up to date`);
