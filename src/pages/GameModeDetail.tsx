import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { getGameModeBySlug } from '../data/gameModeData';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { SITE_LAUNCH_DATE } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT } from '../data/siteStats';

function GameModeDetail() {
  const { modeId } = useParams<{ modeId: string }>();
  const mode = modeId ? getGameModeBySlug(modeId) : undefined;
  const { t } = useTranslation();

  if (!mode) {
    return (
      <ContentLayout
        title="Mode Not Found | BattleGuess"
        description="The requested game mode could not be found."
        canonical="https://battleguess.app/modes"
        path="/modes"
      >
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">
            {t('pages.modes.modeNotFound')}
          </h1>
          <p className="text-slate-500 mb-6">
            {t('pages.modes.modeNotFoundDesc')}
          </p>
          <LocaleLink
            to="/modes"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
          >
            &larr; {t('pages.modes.backToModes')}
          </LocaleLink>
        </div>
      </ContentLayout>
    );
  }

  const label = t(`gameModesData.${mode.slug}.label`);
  const longDesc = t(`gameModesData.${mode.slug}.longDesc`);
  const rules = t(`gameModesData.${mode.slug}.rules`);
  const strategy = t(`gameModesData.${mode.slug}.strategy`);
  const seoTitle = t(`gameModesData.${mode.slug}.seoTitle`, { defaultValue: `${label} Mode | BattleGuess` });
  const seoDescription = t(`gameModesData.${mode.slug}.seoDescription`, { defaultValue: longDesc, battles: UNIQUE_BATTLE_COUNT });

  const jsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://battleguess.app' },
    { name: 'Game Modes', url: 'https://battleguess.app/modes' },
    { name: label, url: `https://battleguess.app/modes/${mode.slug}` },
  ]);

  return (
    <ContentLayout
      title={seoTitle}
      description={seoDescription}
      canonical={`https://battleguess.app/modes/${mode.slug}`}
      path={`/modes/${mode.slug}`}
      pageName={`${label} mode`}
      datePublished={SITE_LAUNCH_DATE}
      speakable={['.mode-rules']}
      jsonLd={jsonLd}
    >
      {/* Back link */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <LocaleLink
          to="/modes"
          className="inline-flex items-center gap-1 text-slate-500 hover:text-primary-600 text-sm font-medium transition-colors"
        >
          &larr; {t('pages.modes.allGameModes')}
        </LocaleLink>
      </motion.div>

      {/* Mode Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-primary-600 text-4xl shadow-lg shadow-primary-200 mb-4">
          {mode.icon}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">
          {label}
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
          {longDesc}
        </p>
      </motion.div>

      {/* Rules */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mb-8"
      >
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mode-rules">
          <h2 className="text-xl font-bold text-slate-800 mb-3 flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">📋</span> How does {label} mode work?
          </h2>
          <p className="text-slate-600 leading-relaxed">{rules}</p>
        </div>
      </motion.section>

      {/* Strategy & Tips */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="mb-12"
      >
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-3 flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">💡</span> {t('pages.modes.strategy')}
          </h2>
          <p className="text-slate-600 leading-relaxed">{strategy}</p>
        </div>
      </motion.section>

      {/* Play Now CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="text-center"
      >
        <LocaleLink
          to={`/?mode=${mode.slug}`}
          className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-3.5 rounded-xl shadow-md shadow-primary-200 hover:shadow-lg hover:shadow-primary-200 transition-all duration-200 text-lg"
        >
          {t('pages.modes.playMode', { mode: label })}
        </LocaleLink>
      </motion.div>
    </ContentLayout>
  );
}

export default GameModeDetail;
