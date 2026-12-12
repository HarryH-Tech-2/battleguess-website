/**
 * Site-wide Schema.org entities and helpers.
 *
 * Every page emits the same Organization, WebSite and Person (creator)
 * entities, referenced by stable @id values, plus one WebPage entity whose
 * name and url match the page's own <title> and canonical. Page components
 * add their specific entities (Article, FAQ answers, ItemList, ...) and
 * reference these ids instead of repeating the data.
 */

export const SITE_URL = 'https://battleguess.app';
export const SITE_NAME = 'BattleGuess';
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const CREATOR_ID = `${SITE_URL}/about#creator`;
export const SITE_LOGO = `${SITE_URL}/og-image.jpg`;

/** Public profiles that identify BattleGuess and its creator. */
export const SOCIAL_PROFILES = [
  'https://x.com/HarryHH1993',
  'https://buymeacoffee.com/harryhh',
  'https://play.google.com/store/apps/details?id=com.harryhh.historydateguesser',
];

/** Date the encyclopedia and content pages first went live (ISO 8601). */
export const SITE_LAUNCH_DATE = '2026-01-15';

export const creatorJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': CREATOR_ID,
  name: 'Harry H',
  url: `${SITE_URL}/about`,
  jobTitle: 'Developer and creator of BattleGuess',
  sameAs: ['https://x.com/HarryHH1993'],
};

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: {
    '@type': 'ImageObject',
    url: SITE_LOGO,
    width: 1200,
    height: 630,
  },
  sameAs: SOCIAL_PROFILES,
  founder: { '@id': CREATOR_ID },
};

export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: ['en', 'fr', 'es'],
  publisher: { '@id': ORGANIZATION_ID },
};

export type WebPageType =
  | 'WebPage'
  | 'AboutPage'
  | 'FAQPage'
  | 'CollectionPage'
  | 'ItemPage'
  | 'ContactPage';

export interface WebPageOptions {
  type?: WebPageType;
  /** Human name of the page (defaults to the <title> without the site suffix). */
  name?: string;
  title: string;
  description: string;
  canonical: string;
  datePublished?: string;
  dateModified?: string;
  /** CSS selectors for the SpeakableSpecification, if the page has one. */
  speakable?: string[];
  /** Extra properties merged into the WebPage entity (e.g. mainEntity). */
  extra?: Record<string, unknown>;
}

/** Strip a trailing " | BattleGuess" / " – BattleGuess" suffix from a title. */
export function pageNameFromTitle(title: string): string {
  return title.replace(/\s*[|–—-]\s*BattleGuess\s*$/i, '').trim() || title;
}

export function webPageId(canonical: string): string {
  return `${canonical}#webpage`;
}

export function buildWebPageJsonLd(opts: WebPageOptions) {
  const page: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': opts.type ?? 'WebPage',
    '@id': webPageId(opts.canonical),
    url: opts.canonical,
    name: opts.name ?? pageNameFromTitle(opts.title),
    description: opts.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
  if (opts.datePublished) page.datePublished = opts.datePublished;
  if (opts.dateModified) page.dateModified = opts.dateModified;
  if (opts.speakable && opts.speakable.length > 0) {
    page.speakable = {
      '@type': 'SpeakableSpecification',
      cssSelector: opts.speakable,
    };
  }
  if (opts.extra) Object.assign(page, opts.extra);
  return page;
}

/**
 * ISO 8601 date for a historical year. Years before 1 CE are written with a
 * leading minus sign and at least four digits ("-1274"); early CE years are
 * zero-padded ("0612"). A bare year is a valid ISO 8601 date and avoids
 * inventing a month and day we do not know.
 */
export function isoYear(year: number): string {
  const abs = String(Math.abs(year)).padStart(4, '0');
  return year < 0 ? `-${abs}` : abs;
}
