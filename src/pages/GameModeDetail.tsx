import { useLanguagePrefix } from '../hooks/useLanguagePrefix';
import { SITE_URL } from '../utils/schema';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { getGameModeBySlug } from '../data/gameModeData';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { SITE_LAUNCH_DATE } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT } from '../data/siteStats';
import { getModeSampleQuestions } from '../data/modeSampleQuestions';
import { getBattleById } from '../data/battles';
import { getBattleSlug } from '../utils/battleHelpers';

function GameModeDetail() {
  const { modeId } = useParams<{ modeId: string }>();
  const mode = modeId ? getGameModeBySlug(modeId) : undefined;
  const { t } = useTranslation();
  const { localePath, currentLang } = useLanguagePrefix();

  if (!mode) {
    return (
      <ContentLayout
        title="Mode Not Found | BattleGuess"
        description="The requested game mode could not be found."
        canonical="https://battleguess.app/modes"
        robots="noindex, follow"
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

  const canonical = SITE_URL + localePath('/modes/' + mode.slug);
  const samples = currentLang === 'en' ? getModeSampleQuestions(mode.slug) : [];

  // Quiz markup for the sample rounds shown on the page. Flashcard is the
  // schema.org question type for a prompt with one short correct answer.
  const quiz = samples.length > 0 && {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    '@id': `${canonical}#quiz`,
    name: `${label} mode: sample questions`,
    about: { '@type': 'Thing', name: 'Military history' },
    educationalLevel: 'Beginner',
    // Google's Education Q&A report flags Quiz markup without this field.
    educationalAlignment: [
      { '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: 'History' },
      { '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: 'Military history' },
    ],
    learningResourceType: 'Quiz',
    isAccessibleForFree: true,
    inLanguage: 'en',
    hasPart: samples.map(q => ({
      '@type': 'Question',
      eduQuestionType: 'Flashcard',
      text: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'BattleGuess', url: SITE_URL + localePath('/') },
      { name: t('pages.modes.title'), url: SITE_URL + localePath('/modes') },
      { name: label, url: canonical },
    ]),
    ...(quiz ? [quiz] : []),
  ];

  return (
    <ContentLayout
      title={seoTitle}
      description={seoDescription}
      canonical={canonical}
      path={`/modes/${mode.slug}`}
      pageName={label}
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
            <span className="text-lg" aria-hidden="true">📋</span> {t('discovery.how', { mode: label })}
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

      {/* Sample rounds, answers behind a reveal */}
      {samples.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mb-12"
          aria-labelledby="sample-questions-heading"
        >
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 id="sample-questions-heading" className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">❓</span> Try three sample questions
            </h2>
            <p className="text-slate-500 text-sm mb-4">Think of your answer, then reveal it.</p>
            <ol className="space-y-3 list-decimal pl-5">
              {samples.map(q => {
                const battle = getBattleById(q.battleId);
                return (
                  <li key={q.battleId} className="text-slate-700 leading-relaxed pl-1">
                    <p>{q.question}</p>
                    <details className="mt-1 group">
                      <summary className="cursor-pointer text-sm font-semibold text-primary-700 hover:underline">
                        Show answer
                      </summary>
                      <p className="mt-1 text-slate-800">
                        {q.answer}{' '}
                        {battle && (
                          <LocaleLink to={`/battles/${getBattleSlug(battle)}`} className="text-primary-700 text-sm hover:underline">
                            Read about it
                          </LocaleLink>
                        )}
                      </p>
                    </details>
                  </li>
                );
              })}
            </ol>
          </div>
        </motion.section>
      )}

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
