import type { VercelRequest, VercelResponse } from '@vercel/node';
import { decodeShareCode, escapeHtml, shareTitle } from './_lib/shareCode.js';

const SITE = 'https://battleguess.app';

/**
 * GET /s/<code> (rewritten to /api/share-page?c=<code> in vercel.json).
 * Serves the tags chat apps read for a link preview (personalised title and
 * the card from /api/og), then forwards people into the game.
 */
export default function handler(req: VercelRequest, res: VercelResponse) {
  const code = typeof req.query.c === 'string' ? req.query.c : '';
  const p = decodeShareCode(code);
  if (!p) {
    res.setHeader('Location', '/');
    return res.status(302).end();
  }

  // Map runs open map mode; everything else replays the same battles as a challenge.
  const target = p.t === 'map' ? '/?mode=map' : `/?challenge=${encodeURIComponent(code)}`;
  const title = shareTitle(p);
  const description = p.t === 'map'
    ? 'See a famous battle, drop a pin where it was fought. Free, no sign-up.'
    : `Name the same ${p.b.length} battles from their pictures and see who knows their history. Free, no sign-up.`;
  // v= busts caches (the card is served immutable): bump it when the card's design changes.
  const image = `${SITE}/api/og?c=${encodeURIComponent(code)}&v=2`;
  const url = `${SITE}/s/${encodeURIComponent(code)}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BattleGuess">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${escapeHtml(url)}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeHtml(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(image)}">
<meta http-equiv="refresh" content="0; url=${escapeHtml(target)}">
</head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:48px">
<p>${escapeHtml(title)}</p>
<p><a href="${escapeHtml(target)}">Play on BattleGuess</a></p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=31536000');
  return res.status(200).send(html);
}
