import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ImageResponse } from '@vercel/og';
import sharp from 'sharp';
import { decodeShareCode } from './_lib/shareCode.js';
import { ogCopy, type OgCopy } from './_lib/ogCopy.js';

/**
 * GET /api/og?c=<share code> -> 1200x630 JPEG preview card for a shared result.
 * Chat apps and social sites fetch this through the og:image tag that
 * api/share-page.ts writes for /s/<code> links.
 *
 * Satori only outputs PNG, and a painting as PNG is ~1 MB; WhatsApp drops preview
 * images much over ~300 KB. So the PNG is re-encoded as a JPEG with sharp, which is
 * why this runs on the Node runtime rather than Edge.
 */

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.length === 1 ? children[0] : children },
});

const GREEN = '#143323';
const GOLD = '#e3bd4f';
const CREAM = '#f5efe0';
const MUTED = '#d9d2bd';
const MARK: Record<string, string> = { g: '#22c55e', y: '#eab308', r: '#ef4444' };

function card(copy: OgCopy, marks: string[], origin: string): Node {
  return h('div', {
    width: '100%', height: '100%', backgroundColor: GREEN, fontFamily: 'Barlow', color: CREAM,
  },
    // Left: every line of text on solid green
    h('div', { flexDirection: 'column', justifyContent: 'space-between', width: '620px', padding: '44px 40px 44px 52px' },
      h('div', { flexDirection: 'column' },
        h('div', { fontSize: '30px', letterSpacing: '8px', color: GOLD, fontWeight: 700 }, 'BATTLEGUESS'),
        h('div', { fontSize: '30px', letterSpacing: '2px', color: MUTED, fontWeight: 600, marginTop: '22px' }, copy.kicker),
        h('div', { fontSize: '68px', fontWeight: 700, lineHeight: 1.0, marginTop: '6px' }, copy.headline),
        h('div', { fontSize: '36px', fontWeight: 600, color: GOLD, marginTop: '8px' }, copy.sub),
      ),
      copy.big
        ? h('div', { alignItems: 'flex-end', gap: '20px' },
            h('div', { fontSize: '112px', fontWeight: 700, color: GOLD, lineHeight: 0.9 }, copy.big),
            h('div', { flexDirection: 'column', gap: '8px', paddingBottom: '4px' },
              h('div', { fontSize: '32px', fontWeight: 600, color: MUTED }, copy.bigLabel),
              marks.length > 0
                ? h('div', { gap: '6px' },
                    ...marks.slice(0, 10).map(m => h('div', { width: '26px', height: '26px', borderRadius: '5px', backgroundColor: MARK[m] }, '')))
                : h('div', {}, ''),
            ),
          )
        : h('div', {}, ''),
      h('div', {
        alignSelf: 'flex-start', backgroundColor: GOLD, color: '#10261a', fontSize: '34px', fontWeight: 700,
        padding: '10px 28px', borderRadius: '999px',
      }, copy.pill),
    ),
    // Right: the mystery battle's painting, edge to edge
    h('div', { position: 'relative', width: '580px', height: '630px' },
      { type: 'img', props: { src: `${origin}/og-thumbs/battle-${copy.heroId}-lg.jpg`, width: 580, height: 630, style: { objectFit: 'cover' } } },
      h('div', {
        position: 'absolute', left: 0, top: 0, width: '90px', height: '630px',
        backgroundImage: `linear-gradient(90deg, ${GREEN}, rgba(20,51,35,0))`,
      }, ''),
      h('div', {
        position: 'absolute', right: '28px', bottom: '28px', width: '84px', height: '84px', borderRadius: '999px',
        backgroundColor: 'rgba(16,38,26,0.92)', border: `4px solid ${GOLD}`, color: GOLD, fontSize: '64px', fontWeight: 700,
        alignItems: 'center', justifyContent: 'center',
      }, '?'),
    ),
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'battleguess.app');
  const proto = String(req.headers['x-forwarded-proto'] ?? (host.startsWith('localhost') ? 'http' : 'https')).split(',')[0];
  const origin = `${proto}://${host}`;
  const code = typeof req.query.c === 'string' ? req.query.c : '';
  const payload = decodeShareCode(code);
  const copy = ogCopy(payload);

  const [bold, semi] = await Promise.all([
    fetch(`${origin}/fonts/barlow-condensed-700-latin.ttf`).then(r => r.arrayBuffer()),
    fetch(`${origin}/fonts/barlow-condensed-600-latin.ttf`).then(r => r.arrayBuffer()),
  ]);
  const png = new ImageResponse(card(copy, (payload?.m ?? '').split(''), origin) as unknown as ConstructorParameters<typeof ImageResponse>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Barlow', data: bold, weight: 700, style: 'normal' },
      { name: 'Barlow', data: semi, weight: 600, style: 'normal' },
    ],
  });
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 78, mozjpeg: true }).toBuffer();

  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.status(200).send(jpeg);
}
