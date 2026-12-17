// Build-time sitemap generator
// Run with: node scripts/generate-sitemap.mjs

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

import { getBattleSlug } from '../src/utils/battleSlug.ts';
import { canonicalBattles } from './read-battles.mjs';
import { quizzes } from '../src/data/quizzes.ts';
import { isTranslated, languagePath } from '../src/data/localizedRoutes.ts';
import { BATTLE_CONTENT_UPDATED } from '../src/data/contentDates.ts';

const BASE_URL = 'https://battleguess.app';
const BUILD_DATE = new Date().toISOString().split('T')[0];
const LANGUAGES = ['en', 'fr', 'es'];

// Game mode slugs (from gameModeData.ts)
const modeSlugs = [
  'daily', 'classic', 'reverse-year', 'campaign', 'challenge', 'map'
];

// Collection slugs, read straight from battleCollections.ts so new
// collections can't be left out of the sitemap (and so never prerendered).
const collectionSlugs = [
  ...readFileSync(resolve(rootDir, 'src/data/battleCollections.ts'), 'utf8')
    .matchAll(/^ {4}slug: '([a-z0-9-]+)',\r?$/gm),
].map(m => m[1]);
if (collectionSlugs.length < 7) throw new Error(`Only found ${collectionSlugs.length} collection slugs`);

function generateSitemap() {
  const battleSlugs = [...canonicalBattles.values()].map(b => ({
    slug: getBattleSlug(b), lastmod: BATTLE_CONTENT_UPDATED[b.civilization],
  }));
  const battlesLastmod = battleSlugs.map(b => b.lastmod).sort().at(-1);
  const urls = [
    ...['/teachers', '/quizzes', ...quizzes.map(q => '/quizzes/' + q.slug)].map(loc => ({
      loc, priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-12',
    })),
    // Home
    { loc: '/', priority: '1.0', changefreq: 'weekly', lastmod: BUILD_DATE },
    // Content pages
    { loc: '/leaderboard', priority: '0.7', changefreq: 'daily', lastmod: '2026-12-17' },
    { loc: '/faq', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-17' },
    { loc: '/about', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/modes', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-12' },
    // Guides (slugs mirror src/data/guides/index.ts)
    { loc: '/guides', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/best-free-history-quiz-games', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/10-most-decisive-battles-in-history', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/beginners-guide-to-military-history', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/battlefield-tactics-explained-for-beginners', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/greatest-military-commanders-of-all-time', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/ancient-rome-vs-ancient-greece-military-comparison', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/top-10-naval-battles-that-ruled-the-waves', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/samurai-battles-feudal-japan', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/women-in-military-history', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/world-war-ii-turning-points', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/how-ancient-warfare-shaped-modern-world', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/latin-american-wars-of-independence', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    { loc: '/guides/history-of-cavalry-from-chariots-to-tanks', priority: '0.7', changefreq: 'monthly', lastmod: '2026-12-12' },
    // Individual mode pages
    ...modeSlugs.map(slug => ({
      loc: `/modes/${slug}`,
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: '2026-12-12',
    })),
    // Battle encyclopedia
    { loc: '/battles', priority: '0.8', changefreq: 'monthly', lastmod: battlesLastmod },
    // Individual battle pages
    ...battleSlugs.map(({ slug, lastmod }) => ({
      loc: `/battles/${slug}`,
      priority: '0.5',
      changefreq: 'yearly',
      lastmod,
    })),
    // Collections
    { loc: '/collections', priority: '0.8', changefreq: 'monthly', lastmod: '2026-12-12' },
    // Individual collection pages
    ...collectionSlugs.map(slug => ({
      loc: `/collections/${slug}`,
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: '2026-12-12',
    })),
  ];

  const allEntries = [];
  for (const url of urls) {
    const languages = isTranslated(url.loc) ? LANGUAGES : ['en'];
    const href = language => BASE_URL + languagePath(url.loc, language);
    const hreflangs = languages.length === 1 ? '' : [...languages, 'x-default'].map(lang =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href(lang === 'x-default' ? 'en' : lang)}"/>`
    ).join('\n');
    for (const lang of languages) {
      allEntries.push({ ...url, loc: href(lang), hreflangs });
    }
  }

  const xmlnsHreflang = '\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${xmlnsHreflang}>
${allEntries.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${u.hreflangs ? '\n' + u.hreflangs : ''}
  </url>`).join('\n')}
</urlset>
`;

  writeFileSync(resolve(rootDir, 'public/sitemap.xml'), xml, 'utf-8');
  console.log(`Sitemap generated with ${allEntries.length} URLs`);
}

generateSitemap();
