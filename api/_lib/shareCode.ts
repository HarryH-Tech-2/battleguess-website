/**
 * Server-side reader for share codes (https://battleguess.app/s/<code>).
 * The format is written by src/utils/shareLink.ts: base64url JSON with
 * t (kind), b (battle ids), s (score), c (won), n (name), m (marks), k (day).
 * Everything is validated here because the code comes from the URL.
 */
export interface ShareCode {
  t: 'run' | 'daily' | 'map' | 'challenge';
  b: number[];
  s: number;
  c: number;
  n: string;
  m: string;
  k?: number;
}

export function decodeShareCode(code: string): ShareCode | null {
  if (!code || code.length > 1200) return null;
  try {
    let b64 = code.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    // atob + TextDecoder rather than Buffer: this also runs on the Edge runtime.
    const bytes = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0));
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    if (!raw || !Array.isArray(raw.b)) return null;
    const ids = (raw.b as unknown[])
      .filter((x): x is number => Number.isInteger(x) && (x as number) > 0 && (x as number) < 10000)
      .slice(0, 20);
    if (ids.length === 0) return null;
    const kinds = ['run', 'daily', 'map', 'challenge'] as const;
    return {
      t: kinds.includes(raw.t) ? raw.t : 'challenge',
      b: ids,
      s: Number.isFinite(raw.s) ? Math.max(0, Math.min(999999, Math.round(raw.s))) : 0,
      c: Number.isFinite(raw.c) ? Math.max(0, Math.min(ids.length, Math.round(raw.c))) : 0,
      n: typeof raw.n === 'string' && raw.n.trim() ? raw.n.trim().slice(0, 24) : 'A Commander',
      m: typeof raw.m === 'string' ? raw.m.replace(/[^gyr]/g, '').slice(0, ids.length) : '',
      k: Number.isInteger(raw.k) && raw.k > 0 && raw.k < 100000 ? raw.k : undefined,
    };
  } catch {
    return null;
  }
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

/** The headline a chat app shows for the link. */
export function shareTitle(p: ShareCode): string {
  const of = `${p.c}/${p.b.length}`;
  if (p.t === 'daily') return `${p.n} got ${of} on BattleGuess Daily${p.k ? ` #${p.k}` : ''}. Your turn?`;
  if (p.t === 'map') return `${p.n} scored ${p.s.toLocaleString('en-US')} pinning battles on the map. Can you beat it?`;
  return `${p.n} named ${of} battles from their pictures. Can you beat that?`;
}
