import type { BattleRoundResult } from '../types';

/**
 * Share links: https://battleguess.app/s/<code>. The code is base64url JSON,
 * so links need no database. /s/<code> is served by api/share-page.ts, which
 * gives chat apps a personalised preview card (api/og.ts) and then sends the
 * visitor to /?challenge=<code> to play the same battles.
 *
 * Keep this format in step with api/_lib/shareCode.ts, which decodes it.
 */
export type ShareKind = 'run' | 'daily' | 'map' | 'challenge';

export interface SharePayload {
  /** kind of result */
  t: ShareKind;
  /** battle ids, in play order */
  b: number[];
  /** score */
  s: number;
  /** battles won */
  c: number;
  /** player name shown to the friend */
  n: string;
  /** one mark per battle: g = won clean, y = won with hints, r = missed */
  m: string;
  /** difficulty / era filters, for the friend's run */
  d?: string;
  v?: string;
  /** daily number, for daily shares */
  k?: number;
}

export function marksFromResults(results: BattleRoundResult[]): string {
  return results.map(r => (!r.correct ? 'r' : r.hintsUsed > 0 ? 'y' : 'g')).join('');
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes base64url or standard base64 (older challenge links), tolerating
 * the spaces a '+' turns into when it passes through a query string.
 */
export function fromBase64Any(code: string): string {
  let b64 = code.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeShare(payload: SharePayload): string {
  return toBase64Url(JSON.stringify({ ...payload, n: payload.n.slice(0, 24) }));
}

export function shareUrl(payload: SharePayload, origin = 'https://battleguess.app'): string {
  return `${origin}/s/${encodeShare(payload)}`;
}

/**
 * The link to hand out. On the live site it is the /s/ preview link; locally
 * and on Vercel previews (where /s/ may not be routed) it goes straight to the
 * challenge.
 */
export function playableShareUrl(payload: SharePayload): string {
  if (typeof window === 'undefined' || window.location.hostname === 'battleguess.app') {
    return shareUrl(payload);
  }
  return `${window.location.origin}/?challenge=${encodeShare(payload)}`;
}

/** Reads a share/challenge code. Returns null if it is not one of ours. */
export function decodeShare(code: string): SharePayload | null {
  try {
    const raw = JSON.parse(fromBase64Any(code));
    if (!raw || !Array.isArray(raw.b) || raw.b.length === 0) return null;
    const ids = raw.b.filter((x: unknown) => Number.isInteger(x) && (x as number) > 0).slice(0, 20);
    if (ids.length === 0) return null;
    return {
      t: ['run', 'daily', 'map', 'challenge'].includes(raw.t) ? raw.t : 'challenge',
      b: ids,
      s: Number.isFinite(raw.s) ? Math.max(0, Math.round(raw.s)) : 0,
      c: Number.isFinite(raw.c) ? Math.max(0, Math.min(ids.length, Math.round(raw.c))) : 0,
      n: typeof raw.n === 'string' && raw.n.trim() ? raw.n.trim().slice(0, 24) : 'A Commander',
      m: typeof raw.m === 'string' ? raw.m.replace(/[^gyr]/g, '').slice(0, ids.length) : '',
      d: typeof raw.d === 'string' ? raw.d : undefined,
      v: typeof raw.v === 'string' ? raw.v : undefined,
      k: Number.isInteger(raw.k) ? raw.k : undefined,
    };
  } catch {
    return null;
  }
}

/** The name a friend sees: signed-in first name, else the challenge name, else "A friend". */
export function sharerName(userName?: string | null): string {
  const first = userName?.trim().split(/\s+/)[0];
  if (first) return first.slice(0, 24);
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('battleguess-player-name') : null;
  if (stored && stored.trim() && stored !== 'Anonymous Commander') return stored.trim().slice(0, 24);
  return 'A friend';
}
