import type { ReactNode } from 'react';
import { LocaleLink } from '../ui/LocaleLink';
import { getBattleById, allBattles } from '../../data/battles';
import { getBattleSlug } from '../../utils/battleHelpers';

const linkClass =
  'text-primary-700 hover:text-primary-900 font-medium underline decoration-primary-300 hover:decoration-primary-500 transition-colors';

/** Resolve a link target written in guide content to an href. */
export function resolveGuideHref(href: string): { to: string; external: boolean } | null {
  const battleMatch = /^battle:(\d+)$/.exec(href);
  if (battleMatch) {
    const battle = getBattleById(Number(battleMatch[1]));
    if (!battle) return null;
    return { to: `/battles/${getBattleSlug(battle)}`, external: false };
  }
  if (href.startsWith('/')) return { to: href, external: false };
  if (/^https?:\/\//.test(href)) return { to: href, external: true };
  return null;
}

// Full battle names ("Battle of Cannae", "Siege of Masada"), longest first so
// "Battle of the Somme" wins over any shorter overlap. Only full names are
// auto-linked; bare place names ("Vienna", "Tours") are too ambiguous.
const battleNamePattern = (() => {
  const names = allBattles
    .filter(b => /^(Battle|Siege|Fall) of /i.test(b.name))
    .map(b => b.name.replace(/\s*\(\d{4}\)\s*$/, ''))
    .filter((n, i, arr) => arr.indexOf(n) === i)
    .sort((a, b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`\\b(${names.join('|')})\\b`, 'g');
})();

function battleByName(name: string) {
  const key = name.toLowerCase();
  let best: (typeof allBattles)[number] | undefined;
  for (const b of allBattles) {
    if (b.name.replace(/\s*\(\d{4}\)\s*$/, '').toLowerCase() !== key) continue;
    if (!best || b.id < best.id) best = b;
  }
  return best;
}

/**
 * Turn plain text into React nodes, auto-linking the first mention of each
 * full battle name to its encyclopedia page. `seen` is shared across a whole
 * guide so each battle is linked once, on first mention.
 */
function linkBattleNames(text: string, seen: Set<number>, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(battleNamePattern)) {
    const battle = battleByName(m[1]);
    if (!battle || seen.has(battle.id)) continue;
    seen.add(battle.id);
    if (m.index! > last) out.push(text.slice(last, m.index));
    out.push(
      <LocaleLink key={`${keyPrefix}-b${i++}`} to={`/battles/${getBattleSlug(battle)}`} className={linkClass}>
        {m[1]}
      </LocaleLink>
    );
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Render one paragraph of guide text with inline links. */
export function renderInline(text: string, seen: Set<number>, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!match) return <span key={`${keyPrefix}-${i}`}>{linkBattleNames(part, seen, `${keyPrefix}-${i}`)}</span>;
    const label = match[1];
    const target = resolveGuideHref(match[2]);
    if (!target) return <span key={`${keyPrefix}-${i}`}>{label}</span>;
    const battleMatch = /^battle:(\d+)$/.exec(match[2]);
    if (battleMatch) seen.add(Number(battleMatch[1]));
    if (target.external) {
      return (
        <a key={`${keyPrefix}-${i}`} href={target.to} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {label}
        </a>
      );
    }
    return (
      <LocaleLink key={`${keyPrefix}-${i}`} to={target.to} className={linkClass}>
        {label}
      </LocaleLink>
    );
  });
}

/** Render a multi-paragraph block of guide text. */
export function renderParagraphs(
  content: string,
  seen: Set<number>,
  keyPrefix: string,
  className = 'text-slate-700 leading-relaxed mb-4 last:mb-0'
): ReactNode[] {
  return content.split(/\n\n+/).map((p, i) => (
    <p key={`${keyPrefix}-p${i}`} className={className}>
      {renderInline(p, seen, `${keyPrefix}-p${i}`)}
    </p>
  ));
}

/** Strip link markup for plain-text uses such as JSON-LD answers. */
export function guidePlainText(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}
