import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { gameModeData } from '../data/gameModeData';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { SITE_LAUNCH_DATE } from '../utils/schema';
import { useLanguagePrefix } from '../hooks/useLanguagePrefix';
import { SITE_URL } from '../utils/schema';

function GameModes() {
  const { t } = useTranslation();
  const { currentLang, localePath } = useLanguagePrefix();
  const url = SITE_URL + localePath('/modes');

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': url + '#modes',
    name: t('pages.modes.title'),
    numberOfItems: gameModeData.length,
    itemListElement: gameModeData.map((mode, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: t(`gameModesData.${mode.slug}.label`),
      description: t(`gameModesData.${mode.slug}.shortDesc`),
      url: url + '/' + mode.slug,
    })),
  };

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'BattleGuess', url: SITE_URL + localePath('/') },
      { name: t('pages.modes.title'), url },
    ]),
    itemList,
  ];

  return (
    <ContentLayout
      title={t('discovery.modesTitle')}
      description={t('discovery.modesDesc')}
      canonical="https://battleguess.app/modes"
      path="/modes"
      pageType="CollectionPage"
      pageName={t('pages.modes.title')}
      pageExtra={{ mainEntity: { '@id': url + '#modes' } }}
      datePublished={SITE_LAUNCH_DATE}
      jsonLd={jsonLd}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">
          {t('pages.modes.title')}
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          {t('pages.modes.subtitle')}
        </p>
      </motion.div>

      {/* Mode Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {gameModeData.map((mode, index) => (
          <motion.article
            key={mode.slug}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.06 }}
            className="h-full"
          >
            <LocaleLink
              to={`/modes/${mode.slug}`}
              className="block bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-200 transition-all duration-200 group h-full"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-primary-600 flex items-center justify-center text-2xl shadow-md shadow-primary-200 group-hover:scale-105 transition-transform">
                  {mode.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="font-bold text-slate-800 text-lg group-hover:text-primary-700 transition-colors">
                    {t(`gameModesData.${mode.slug}.label`)}
                  </h2>
                  <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                    {t(`gameModesData.${mode.slug}.shortDesc`)}
                  </p>
                  <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                    {t(`gameModesData.${mode.slug}.longDesc`)}
                  </p>
                </div>
              </div>
            </LocaleLink>
          </motion.article>
        ))}
      </div>

      {/* Which mode should I pick? */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="mt-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100"
      >
        <h2 className="text-xl font-bold text-slate-800 mb-3">{t('discovery.which')}</h2>
        <div className="text-slate-600 leading-relaxed space-y-3">
          <p><LocaleLink to="/modes/map" className="font-semibold text-primary-700 underline">{t('gameModesData.map.label')}</LocaleLink> · {t('discovery.choice')}</p>
          {currentLang === 'en' && <><p>
            New players usually start with <LocaleLink to="/modes/classic" className="font-semibold text-primary-700 hover:underline">Classic</LocaleLink>:
            pick an era and a difficulty, look at the picture, and name the battle with up to four hints.
            If you only have a few minutes, the <LocaleLink to="/modes/daily" className="font-semibold text-primary-700 hover:underline">Daily Challenge</LocaleLink>{' '}
            gives everyone the same five battles once a day and tracks your streak.
          </p>
          <p>
            <LocaleLink to="/modes/reverse-year" className="font-semibold text-primary-700 hover:underline">Year mode</LocaleLink> drops the image and asks when a
            named battle was fought, so it suits players who know their timelines.{' '}
            <LocaleLink to="/modes/campaign" className="font-semibold text-primary-700 hover:underline">Campaign</LocaleLink> walks through one period at a time with
            story text between missions, which is the best way to learn an era you do not know yet.{' '}
            <LocaleLink to="/modes/challenge" className="font-semibold text-primary-700 hover:underline">Challenge</LocaleLink> lets you send a link so a friend plays
            the exact same battles and you compare scores.
          </p></>}
        </div>
      </motion.section>
    </ContentLayout>
  );
}

export default GameModes;
