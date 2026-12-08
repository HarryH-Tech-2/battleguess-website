import { useEffect, useState } from 'react';

/** Era scenes in crossfade order. Files live in public/backdrops (wide: desktop, tall: phones). */
export const BACKDROP_ERAS = ['ancient', 'medieval', 'napoleonic', 'ww2'] as const;
type Era = (typeof BACKDROP_ERAS)[number];

const PHONE_QUERY = '(max-width: 639px)';
const src = (era: Era, shape: 'wide' | 'tall') => `/backdrops/era-${era}-${shape}.webp`;

// Fixed positions so the prerendered HTML and the client agree.
const EMBERS = [
  { left: '6%', dur: 7, delay: 0 },
  { left: '15%', dur: 9, delay: 2.5 },
  { left: '24%', dur: 6.5, delay: 4 },
  { left: '36%', dur: 8, delay: 1 },
  { left: '47%', dur: 10, delay: 5.5 },
  { left: '58%', dur: 7.5, delay: 3 },
  { left: '67%', dur: 9.5, delay: 0.5 },
  { left: '78%', dur: 6, delay: 6 },
  { left: '88%', dur: 8.5, delay: 2 },
  { left: '95%', dur: 7, delay: 4.5 },
];

function Scene({ era, eager }: { era: Era; eager?: boolean }) {
  return (
    <picture>
      <source media={PHONE_QUERY} srcSet={src(era, 'tall')} />
      <img
        src={src(era, 'wide')}
        alt=""
        decoding="async"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'low'}
        className="battle-backdrop__img"
      />
    </picture>
  );
}

interface BattleBackdropProps {
  /** `content`: taller banner for guides and battle pages; `game`: a shorter one. */
  variant: 'content' | 'game';
  /** While a round is being played: dim, still, no embers, so the puzzle painting leads. */
  quiet?: boolean;
}

/**
 * Painted battle banner at the top of the page. The first era is always the static base
 * layer (it is what the prerendered HTML and reduced-motion users get). After the page
 * has loaded, the other eras are added on top and crossfade in turn, ending on a copy
 * of the first so the loop is seamless. Only transform and opacity animate.
 */
export function BattleBackdrop({ variant, quiet = false }: BattleBackdropProps) {
  const [cycling, setCycling] = useState(false);

  useEffect(() => {
    // The prerender (scripts/prerender.mjs) drives headless Chrome, which reports
    // navigator.webdriver. Keep the extra eras out of the static HTML so visitors
    // only download them after the page has loaded.
    if (navigator.webdriver) return;
    const start = () => setCycling(true);
    if (document.readyState === 'complete') {
      start();
      return;
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  const [first, ...rest] = BACKDROP_ERAS;
  return (
    <div className="battle-backdrop" data-variant={variant} data-quiet={quiet || undefined} aria-hidden="true">
      <div className="battle-backdrop__layer battle-backdrop__base">
        <Scene era={first} eager />
      </div>
      {cycling && (
        <div className="battle-backdrop__cycle">
          {[...rest, first].map((era, i) => (
            <div key={`${era}-${i}`} className="battle-backdrop__layer battle-backdrop__fade" style={{ animationDelay: `${8 + i * 10}s` }}>
              <Scene era={era} />
            </div>
          ))}
        </div>
      )}
      <div className="battle-backdrop__smoke" />
      <div className="battle-backdrop__embers">
        {EMBERS.map((e, i) => (
          <span key={i} style={{ left: e.left, animationDuration: `${e.dur}s`, animationDelay: `${e.delay}s` }} />
        ))}
      </div>
      <div className="battle-backdrop__fadeout" />
    </div>
  );
}

/** Space in the page flow so content starts where the banner has faded into paper. */
export function BattleBackdropSpacer({ variant }: { variant: 'content' | 'game' }) {
  return <div className="battle-backdrop-spacer" data-variant={variant} aria-hidden="true" />;
}
