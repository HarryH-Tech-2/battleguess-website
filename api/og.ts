import { ImageResponse } from '@vercel/og';
import { decodeShareCode, type ShareCode } from './_lib/shareCode.js';

/**
 * GET /api/og?c=<share code> -> 1200x630 PNG preview card for a shared result.
 * Chat apps and social sites fetch this through the og:image tag that
 * api/share-page.ts writes for /s/<code> links.
 */
export const config = { runtime: 'edge' };

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.length === 1 ? children[0] : children },
});

const GOLD = '#e3bd4f';
const MARK: Record<string, string> = { g: '#22c55e', y: '#eab308', r: '#ef4444' };

/** The card font only covers Latin script; other characters would render as boxes. */
function cardName(name: string): string {
  return name.replace(/[^ -ɏ]/g, '').trim() || 'A friend';
}

function card(p: ShareCode | null, origin: string): Node {
  const thumbs = (p?.b ?? [1, 12, 145, 5]).slice(0, 4);
  const total = p?.b.length ?? 10;
  const isMap = p?.t === 'map';
  const big = !p ? 'BattleGuess' : isMap ? p.s.toLocaleString('en-US') : `${p.c}/${total}`;
  const bigLabel = !p ? 'Guess the battle from the picture' : isMap ? 'points pinning battles on the map' : 'battles named from the picture';
  const kicker = !p ? 'Free military history game'
    : p.t === 'daily' ? `Daily challenge${p.k ? ` #${p.k}` : ''}`
    : `${cardName(p.n)} challenges you`;
  const marks = (p?.m ?? '').split('');

  return h('div', {
    // Flat colour: a gradient roughly doubles the PNG size, and WhatsApp
    // drops preview images much over ~300 KB.
    width: '100%', height: '100%', backgroundColor: '#143323',
    fontFamily: 'Barlow', color: '#f5efe0', padding: '48px 56px', gap: '40px',
  },
    // left column
    h('div', { flexDirection: 'column', justifyContent: 'space-between', width: '560px' },
      h('div', { flexDirection: 'column' },
        h('div', { fontSize: '30px', letterSpacing: '6px', color: GOLD, fontWeight: 700 }, 'BATTLEGUESS'),
        h('div', { fontSize: '44px', marginTop: '18px', fontWeight: 600, lineHeight: 1.1 }, kicker),
        h('div', { fontSize: isMap || !p ? '120px' : '170px', fontWeight: 700, color: GOLD, lineHeight: 1, marginTop: '10px' }, big),
        h('div', { fontSize: '34px', fontWeight: 600, color: '#d9d2bd' }, bigLabel),
        marks.length > 0
          ? h('div', { gap: '10px', marginTop: '26px' },
              ...marks.map(m => h('div', { width: '40px', height: '40px', borderRadius: '8px', backgroundColor: MARK[m] }, '')))
          : h('div', {}, ''),
      ),
      h('div', {
        alignSelf: 'flex-start', backgroundColor: GOLD, color: '#10261a', fontSize: '34px', fontWeight: 700,
        padding: '10px 26px', borderRadius: '999px',
      }, p ? 'Can you beat it? battleguess.app' : 'Play free at battleguess.app'),
    ),
    // right column: the battles they played
    h('div', { flexWrap: 'wrap', width: '440px', gap: '22px', alignContent: 'center' },
      ...thumbs.map((id, i) => h('div', {
        position: 'relative', width: '200px', height: '150px', borderRadius: '14px', overflow: 'hidden',
        border: `3px solid ${GOLD}`, transform: `rotate(${[-2, 1.5, 1, -1.5][i]}deg)`,
      },
        { type: 'img', props: { src: `${origin}/og-thumbs/battle-${id}.jpg`, width: 200, height: 150, style: { objectFit: 'cover' } } },
        h('div', {
          position: 'absolute', right: '8px', bottom: '8px', width: '40px', height: '40px', borderRadius: '999px',
          backgroundColor: 'rgba(16,38,26,0.85)', color: GOLD, fontSize: '30px', fontWeight: 700,
          alignItems: 'center', justifyContent: 'center',
        }, '?'),
      )),
    ),
  );
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const origin = url.origin;
  const payload = decodeShareCode(url.searchParams.get('c') ?? '');
  const [bold, semi] = await Promise.all([
    fetch(`${origin}/fonts/barlow-condensed-700-latin.ttf`).then(r => r.arrayBuffer()),
    fetch(`${origin}/fonts/barlow-condensed-600-latin.ttf`).then(r => r.arrayBuffer()),
  ]);
  return new ImageResponse(card(payload, origin) as unknown as ConstructorParameters<typeof ImageResponse>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Barlow', data: bold, weight: 700, style: 'normal' },
      { name: 'Barlow', data: semi, weight: 600, style: 'normal' },
    ],
    headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
