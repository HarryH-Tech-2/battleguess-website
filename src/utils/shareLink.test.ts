import { describe, expect, it } from 'vitest';
import { decodeShare, encodeShare, marksFromResults } from './shareLink';
import { decodeShareCode } from '../../api/_lib/shareCode';

const payload = { t: 'run' as const, b: [1, 12, 145], s: 1240, c: 2, n: 'Zoë 🗡', m: 'gyr' };

describe('share links', () => {
  it('round-trips, including non-ASCII names', () => {
    const code = encodeShare(payload);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeShare(code)).toMatchObject(payload);
  });

  it('reads old ?challenge= links (standard base64, no kind)', () => {
    const old = btoa(JSON.stringify({ b: [5, 6], s: 300, c: 1, d: 'all', v: 'all', n: 'Old Timer' }));
    expect(decodeShare(old)).toMatchObject({ t: 'challenge', b: [5, 6], s: 300, c: 1, n: 'Old Timer' });
  });

  it("survives a query string turning '+' into a space", () => {
    const old = btoa(JSON.stringify({ b: [62, 63, 64, 65, 66], s: 999, c: 5, n: '>>>???' }));
    expect(old).toContain('+');
    expect(decodeShare(old.replace(/\+/g, ' '))?.b).toEqual([62, 63, 64, 65, 66]);
  });

  it('rejects junk and clamps bad numbers', () => {
    expect(decodeShare('not-a-code')).toBeNull();
    expect(decodeShare(encodeShare({ ...payload, b: [] }))).toBeNull();
    expect(decodeShare(encodeShare({ ...payload, c: 99 }))?.c).toBe(3);
  });

  it('server decoder agrees with the client', () => {
    const code = encodeShare(payload);
    expect(decodeShareCode(code)).toMatchObject({ b: [1, 12, 145], s: 1240, c: 2, n: 'Zoë 🗡', m: 'gyr', t: 'run' });
    expect(decodeShareCode('%%%')).toBeNull();
  });

  it('turns results into marks', () => {
    expect(marksFromResults([
      { battleId: 1, correct: true, hintsUsed: 0, difficulty: 'easy' },
      { battleId: 2, correct: true, hintsUsed: 2, difficulty: 'easy' },
      { battleId: 3, correct: false, hintsUsed: 0, difficulty: 'hard' },
    ])).toBe('gyr');
  });
});
