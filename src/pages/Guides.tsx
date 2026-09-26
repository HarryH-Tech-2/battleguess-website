import { motion } from 'framer-motion';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { guideIndexEntries, guides } from '../data/guides';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { SITE_URL } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT } from '../data/siteStats';

const CANONICAL = `${SITE_URL}/guides`;
const LIST_ID = `${CANONICAL}#guides`;

function Guides() {
  const latest = guides.map(g => g.dateModified).sort().at(-1) ?? '2026-09-26';

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'Home', url: SITE_URL },
      { name: 'Guides', url: CANONICAL },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': LIST_ID,
      name: 'BattleGuess military history guides',
      numberOfItems: guideIndexEntries.length,
      itemListElement: guideIndexEntries.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        description: g.description,
        url: `${CANONICAL}/${g.slug}`,
      })),
    },
  ];

  return (
    <ContentLayout
      title="Military History Guides: Battles, Tactics and Commanders | BattleGuess"
      description="Long-form guides to military history: the most decisive battles, how tactics work, the greatest commanders, naval and samurai warfare, women at war, and a beginner's starting point."
      canonical={CANONICAL}
      path="/guides"
      pageType="CollectionPage"
      pageName="Military history guides"
      pageExtra={{ mainEntity: { '@id': LIST_ID } }}
      datePublished="2025-11-10"
      dateModified={latest}
      jsonLd={jsonLd}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">Military History Guides</h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
          Longer reads written by the BattleGuess developer, each with a byline, a last-updated date, a sources
          list and links into the {UNIQUE_BATTLE_COUNT}-battle{' '}
          <LocaleLink to="/battles" className="text-primary-700 font-medium hover:underline">encyclopedia</LocaleLink>.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {guideIndexEntries.map((g, index) => (
          <motion.article
            key={g.slug}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4) }}
            className="h-full"
          >
            <LocaleLink
              to={`/guides/${g.slug}`}
              className="flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
            >
              {g.image ? (
                <div className="aspect-[16/7] bg-slate-100 overflow-hidden">
                  <img
                    src={g.image}
                    alt={g.imageAlt ?? ''}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    width={1024}
                    height={448}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="aspect-[16/7] bg-gradient-to-br from-primary-100 to-emerald-100 flex items-center justify-center text-primary-700 font-bold text-lg px-6 text-center">
                  Comparison
                </div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <h2 className="font-bold text-slate-800 text-lg leading-snug group-hover:text-primary-700 transition-colors mb-2">
                  {g.title}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed flex-1">{g.description}</p>
                <p className="text-slate-400 text-xs mt-3">
                  {g.readTime} &middot; Updated{' '}
                  {new Date(`${g.dateModified}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}
                </p>
              </div>
            </LocaleLink>
          </motion.article>
        ))}
      </div>

      <div className="mt-12 text-center bg-gradient-to-br from-primary-50 to-emerald-100/50 rounded-2xl p-8 border border-primary-200/50">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Prefer to learn by playing?</h2>
        <p className="text-slate-600 mb-5">Five battles a day, the same for everyone, with a streak to keep.</p>
        <LocaleLink to="/modes/daily" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-primary-200 transition-all">
          Play the Daily Challenge
        </LocaleLink>
      </div>
    </ContentLayout>
  );
}

export default Guides;
