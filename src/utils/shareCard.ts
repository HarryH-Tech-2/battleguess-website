import type { BattleRoundResult, GameMode } from '../types';
import { battleImages } from '../data/battleImages';
import { heroIndex } from './heroBattle';
import { marksFromResults } from './shareLink';

export interface ShareCardData {
  score: number;
  accuracy: number;
  streak: number;
  rank: string;
  battlesWon: number;
  totalBattles: number;
  battleResults: BattleRoundResult[];
  isDaily?: boolean;
  /** Game mode, so the card's wording fits (map and reverse-year differ). */
  mode?: GameMode;
  /** Challenge link to share instead of the bare site address. */
  link?: string;
}

export type ShareStatus = 'shared' | 'copied' | 'failed';

const WIDTH = 1080;
const HEIGHT = 1350;

// Brand colours (match api/og.ts)
const GREEN = '#10261a';
const GOLD = '#e3bd4f';
const CREAM = '#f5efe0';
const MUTED = '#d9d2bd';
const FONT = '"Barlow Condensed", "Arial Narrow", system-ui, sans-serif';

/** The battle whose painting fills the card, by the same rule as the link preview. */
export function pickHeroBattleId(results: BattleRoundResult[]): number | null {
  if (results.length === 0) return null;
  return results[heroIndex(marksFromResults(results))].battleId;
}

export interface ShareCardCopy {
  kicker: string;
  hook: string;
  ask: string;
  big: string;
  bigLabel: string;
  cta: string;
}

/** Every line of text on the saved card. Pure, so it is unit-tested. */
export function shareCardCopy(data: ShareCardData): ShareCardCopy {
  const isMap = data.mode === 'map';
  const isReverse = data.mode === 'reverse-year';
  const dayNumber = data.isDaily ? data.rank.match(/#\s*(\d+)/)?.[1] : undefined;
  const kicker = data.isDaily
    ? `DAILY CHALLENGE${dayNumber ? ` #${dayNumber}` : ''}`
    : `RANK · ${data.rank.toUpperCase()}`;

  if (isMap) {
    return {
      kicker,
      hook: 'Where was this fought?',
      ask: 'Can you beat my score?',
      big: data.score.toLocaleString('en-US'),
      bigLabel: 'points pinning battles on the map',
      cta: 'Beat me at battleguess.app',
    };
  }
  const won = data.battlesWon > 0;
  return {
    kicker,
    hook: !won
      ? 'Which battle is this?'
      : isReverse
        ? 'I dated this battle from the painting alone.'
        : 'I named this battle from the painting alone.',
    ask: won ? 'Can you?' : 'Can you name it?',
    big: `${data.battlesWon}/${data.totalBattles}`,
    bigLabel: isReverse ? 'battles dated from the painting' : 'battles named from the painting',
    cta: 'Beat me at battleguess.app',
  };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Barlow Condensed from /fonts; falls back to system fonts if it cannot load. */
async function loadCardFonts(): Promise<void> {
  if (typeof FontFace === 'undefined' || !document.fonts) return;
  try {
    const faces = [
      new FontFace('Barlow Condensed', 'url(/fonts/barlow-condensed-700-latin.woff2)', { weight: '700' }),
      new FontFace('Barlow Condensed', 'url(/fonts/barlow-condensed-600-latin.woff2)', { weight: '600' }),
    ];
    const loaded = await Promise.all(faces.map((f) => f.load()));
    loaded.forEach((f) => document.fonts.add(f));
  } catch {
    // system fonts it is
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  const srcRatio = img.width / img.height;
  const dstRatio = dw / dh;
  let sx = 0,
    sy = 0,
    sw = img.width,
    sh = img.height;
  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dstRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function resultColor(r: BattleRoundResult): string {
  if (!r.correct) return '#ef4444';
  if (r.hintsUsed > 0) return '#eab308';
  return '#22c55e';
}

/** Splits text into lines no wider than maxWidth at the current font. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Like wrapLines, but evens out line lengths so no single word is left on its own. */
function balancedLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const count = wrapLines(ctx, text, maxWidth).length;
  if (count < 2) return [text];
  let lo = maxWidth / count;
  let hi = maxWidth;
  while (hi - lo > 4) {
    const mid = (lo + hi) / 2;
    if (wrapLines(ctx, text, mid).length > count) lo = mid;
    else hi = mid;
  }
  return wrapLines(ctx, text, hi);
}

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  // letterSpacing is newer canvas API; older browsers just ignore it
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`;
}

/**
 * Movie-poster card: the hero battle's painting (unnamed, with a "?" badge) fills the
 * top, and every line of text sits on solid dark green below it so it stays readable
 * even when a chat app shrinks the card to a thumbnail.
 */
export async function generateShareCard(data: ShareCardData): Promise<Blob> {
  const copy = shareCardCopy(data);
  const heroId = pickHeroBattleId(data.battleResults) ?? Number(Object.keys(battleImages)[0]);
  const [img] = await Promise.all([
    battleImages[heroId] ? loadImage(battleImages[heroId]) : Promise.resolve(null),
    loadCardFonts(),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const PAD = 60;
  const ART_H = 760;

  ctx.fillStyle = GREEN;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // --- Painting ---
  if (img) drawCoverImage(ctx, img, 0, 0, WIDTH, ART_H);
  // Near-solid behind the wordmark: the paintings carry their own small labels
  const topScrim = ctx.createLinearGradient(0, 0, 0, 280);
  topScrim.addColorStop(0, 'rgba(16,38,26,0.96)');
  topScrim.addColorStop(0.45, 'rgba(16,38,26,0.8)');
  topScrim.addColorStop(1, 'rgba(16,38,26,0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, WIDTH, 280);
  const fade = ctx.createLinearGradient(0, ART_H - 260, 0, ART_H);
  fade.addColorStop(0, 'rgba(16,38,26,0)');
  fade.addColorStop(1, GREEN);
  ctx.fillStyle = fade;
  ctx.fillRect(0, ART_H - 260, WIDTH, 260);

  // Wordmark
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.font = `700 56px ${FONT}`;
  setSpacing(ctx, 12);
  ctx.fillText('BATTLEGUESS', WIDTH / 2, 92);
  setSpacing(ctx, 0);

  // "?" badge: the battle's name is the mystery
  const bx = WIDTH - PAD - 56;
  const by = ART_H - 150;
  ctx.fillStyle = 'rgba(16,38,26,0.92)';
  ctx.beginPath();
  ctx.arc(bx, by, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = `700 84px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('?', bx, by + 4);
  ctx.textBaseline = 'alphabetic';

  // --- Text band (solid green from here down) ---
  ctx.textAlign = 'left';
  let y = ART_H + 40;
  ctx.fillStyle = MUTED;
  ctx.font = `600 40px ${FONT}`;
  setSpacing(ctx, 3);
  ctx.fillText(copy.kicker, PAD, y);
  setSpacing(ctx, 0);

  ctx.font = `700 64px ${FONT}`;
  ctx.fillStyle = CREAM;
  for (const line of balancedLines(ctx, copy.hook, WIDTH - PAD * 2)) {
    y += 68;
    ctx.fillText(line, PAD, y);
  }
  y += 68;
  ctx.fillStyle = GOLD;
  ctx.fillText(copy.ask, PAD, y);

  // Score row, pinned above the button
  const pillH = 92;
  const pillY = HEIGHT - PAD - pillH;
  const scoreBase = pillY - 40;
  ctx.font = `700 160px ${FONT}`;
  ctx.fillStyle = GOLD;
  ctx.fillText(copy.big, PAD, scoreBase);
  const rightX = PAD + ctx.measureText(copy.big).width + 36;
  const rightW = WIDTH - PAD - rightX;

  ctx.fillStyle = MUTED;
  ctx.font = `600 40px ${FONT}`;
  const labelLines = balancedLines(ctx, copy.bigLabel, rightW).slice(0, 2);
  // Bottom label line sits just above the result squares (or the score's baseline)
  const hasSquares = data.battleResults.length > 0;
  let ly = scoreBase - (hasSquares ? 36 + 22 : 10) - (labelLines.length - 1) * 44;
  for (const line of labelLines) {
    ctx.fillText(line, rightX, ly);
    ly += 44;
  }

  // Result squares
  const results = data.battleResults.slice(0, 20);
  if (results.length > 0) {
    const gap = 8;
    const size = Math.min(36, Math.floor((rightW + gap) / results.length) - gap);
    const sy = scoreBase - size;
    results.forEach((r, i) => {
      ctx.fillStyle = resultColor(r);
      roundRectPath(ctx, rightX + i * (size + gap), sy, size, size, 6);
      ctx.fill();
    });
  }

  // Gold button
  roundRectPath(ctx, PAD, pillY, WIDTH - PAD * 2, pillH, pillH / 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = GREEN;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 48px ${FONT}`;
  ctx.fillText(copy.cta, WIDTH / 2, pillY + pillH / 2 + 2);
  ctx.textBaseline = 'alphabetic';

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.9);
  });
}

export function generateShareText(data: ShareCardData): string {
  const lines: string[] = [];

  if (data.isDaily) {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    lines.push(`🎖️ BattleGuess Daily — ${today}`);
    lines.push(`Score: ${data.battlesWon}/${data.totalBattles}`);
  } else {
    lines.push(`🎖️ BattleGuess — ${data.rank}`);
    lines.push(`⭐ ${data.score.toLocaleString()} pts · 🎯 ${data.accuracy}% · 🔥 ${data.streak} streak`);
  }

  if (data.isDaily && data.streak > 0) {
    lines.push(`Streak: ${data.streak} days`);
  }
  lines.push('');

  if (data.battleResults.length > 0) {
    const emojis = data.battleResults.map((result) => {
      if (!result.correct) return '🔴';
      if (result.hintsUsed > 0) return '🟡';
      return '🟢';
    });
    lines.push(emojis.join(''));
    lines.push('');
  }

  lines.push(data.link ? 'Can you beat me? Same battles, your turn:' : 'Can you beat me? Play the military history game:');
  lines.push(data.link ?? 'https://battleguess.app');
  lines.push('');
  lines.push('#BattleGuess #MilitaryHistory');

  return lines.join('\n');
}

export async function shareResult(data: ShareCardData): Promise<ShareStatus> {
  const shareText = generateShareText(data);

  if (navigator.share) {
    try {
      const blob = await generateShareCard(data);
      const file = new File([blob], 'battleguess-score.jpg', { type: 'image/jpeg' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'BattleGuess Score',
          text: shareText,
          url: data.link ?? 'https://battleguess.app',
          files: [file],
        });
        return 'shared';
      }

      await navigator.share({
        title: 'BattleGuess Score',
        text: shareText,
        url: 'https://battleguess.app',
      });
      return 'shared';
    } catch {
      // user cancelled or share failed — fall through
    }
  }

  try {
    await navigator.clipboard.writeText(shareText);
    return 'copied';
  } catch {
    return 'failed';
  }
}
