import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { CREATOR_ID, ORGANIZATION_ID, SITE_LAUNCH_DATE } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT, ERA_COUNT } from '../data/siteStats';

/** Bump when the About copy changes so dateModified stays honest. */
const ABOUT_UPDATED = '2026-09-26';

const linkClass =
  'text-primary-600 hover:text-primary-800 font-medium underline decoration-primary-300 hover:decoration-primary-500 transition-colors';

function About() {
  const { t } = useTranslation();
  const counts = { battles: UNIQUE_BATTLE_COUNT, eras: ERA_COUNT };

  const steps = [
    { number: 1, title: t('pages.about.step1Title'), description: t('pages.about.step1Desc') },
    { number: 2, title: t('pages.about.step2Title'), description: t('pages.about.step2Desc') },
    { number: 3, title: t('pages.about.step3Title'), description: t('pages.about.step3Desc') },
    { number: 4, title: t('pages.about.step4Title'), description: t('pages.about.step4Desc') },
    { number: 5, title: t('pages.about.step5Title'), description: t('pages.about.step5Desc') },
  ];

  const features = [
    { icon: '🎨', title: t('pages.about.features.aiImages'), description: t('pages.about.featureAiDesc') },
    { icon: '🎮', title: t('pages.about.features.gameModes'), description: t('pages.about.featureModesDesc') },
    { icon: '⚔️', title: t('pages.about.features.battles', counts), description: t('pages.about.featureBattlesDesc', counts) },
    { icon: '🏛️', title: t('pages.about.features.eras', counts), description: t('pages.about.featureErasDesc', counts) },
  ];

  // The page is an AboutPage about the BattleGuess organization. Google
  // retired HowTo rich results in 2023, so the how-to-play steps are plain
  // headed content rather than HowTo markup.
  const pageExtra = {
    about: { '@id': ORGANIZATION_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
  };

  const jsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: 'https://battleguess.app' },
    { name: 'About', url: 'https://battleguess.app/about' },
  ]);

  return (
    <ContentLayout
      title="About BattleGuess | How to Play"
      description={`How to play BattleGuess, the free military history quiz: ${UNIQUE_BATTLE_COUNT} battles, ${ERA_COUNT} eras, 5 game modes, who made it, and where the battle facts come from.`}
      canonical="https://battleguess.app/about"
      path="/about"
      pageType="AboutPage"
      pageName="About BattleGuess"
      pageExtra={pageExtra}
      datePublished={SITE_LAUNCH_DATE}
      dateModified={ABOUT_UPDATED}
      jsonLd={jsonLd}
    >
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-14"
      >
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
          {t('pages.about.title')}
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
          {t('pages.about.description', counts)}
        </p>
      </motion.div>

      {/* How to Play */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-16"
      >
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-8">
          {t('pages.about.howToPlay')}
        </h2>
        <ol className="space-y-4 list-none p-0 m-0">
          {steps.map((step, index) => (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.15 + index * 0.08 }}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex gap-4 items-start"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-emerald-600 text-white font-bold flex items-center justify-center text-lg shadow-md shadow-primary-200">
                {step.number}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-lg mb-1">
                  {step.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </motion.section>

      {/* What Makes BattleGuess Special */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mb-16"
      >
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-8">
          {t('pages.about.whatMakesSpecial')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.35 + index * 0.08 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center"
            >
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="font-semibold text-slate-800 text-lg mb-2">
                {feature.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Where the facts come from */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="mb-16"
      >
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-8">
          Where the battle facts come from
        </h2>
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100">
          <div className="max-w-2xl mx-auto space-y-4 text-slate-600 leading-relaxed">
            <p>
              Every battle in the{' '}
              <LocaleLink to="/battles" className={linkClass}>encyclopedia</LocaleLink>{' '}
              has a date, a location, a short account of what happened and why it mattered, and one
              lesser-known fact. These are compiled from widely available published histories and
              general reference works, and each battle page links to the matching Wikipedia article so
              you can read further and check the sources for yourself.
            </p>
            <p>
              Dates for ancient battles follow the conventional scholarly dating and are shown as BCE
              or CE. Where historians disagree about numbers such as army sizes or casualties, the
              descriptions use the commonly cited range rather than a single precise figure.
            </p>
            <p>
              The battle images are AI-generated artistic interpretations made for the game. They are
              not historical paintings or photographs, and they should not be treated as visual
              evidence of how a battle looked.
            </p>
            <p>
              Spotted an error? Corrections are welcome: use the contact details below and the page
              will be fixed in the next update.
            </p>
          </div>
        </div>
      </motion.section>

      {/* About the Creator */}
      <motion.section
        id="creator"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mb-16"
      >
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-8">
          About the Creator
        </h2>
        <div
          className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 text-center"
          itemScope
          itemType="https://schema.org/Person"
          itemID={CREATOR_ID}
        >
          <div className="max-w-xl mx-auto">
            <p className="text-slate-600 leading-relaxed mb-4">
              BattleGuess was created by{' '}
              <a
                href="https://x.com/HarryHH1993"
                target="_blank"
                rel="noopener noreferrer me"
                className={linkClass}
                itemProp="url"
              >
                <span itemProp="name">Harry H</span>
              </a>
              , an independent web developer and lifelong military history reader based in the UK.
              He builds and maintains the game, writes the battle descriptions and hints, and runs the
              daily challenge.
            </p>
            <p className="text-slate-600 leading-relaxed mb-4">
              What started as a side project combining a love of history with web development has
              grown into a game featuring {UNIQUE_BATTLE_COUNT} battles across {ERA_COUNT} eras, five
              game modes, a daily challenge with a global leaderboard, and a companion Android app,{' '}
              <a
                href="https://play.google.com/store/apps/details?id=com.harryhh.historydateguesser"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                History Quiz: Guess the Date
              </a>
              .
            </p>
            <div id="contact" className="text-slate-600 leading-relaxed">
              <h3 className="font-semibold text-slate-800 text-lg mb-2">Contact</h3>
              <p>
                Feedback, corrections and suggestions are welcome. Reach out on{' '}
                <a
                  href="https://x.com/HarryHH1993"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  X (Twitter)
                </a>{' '}
                or use the feedback button in the bottom corner of any page. You can also read the{' '}
                <a href="/privacy-policy.html" className={linkClass}>privacy policy</a>.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="text-center"
      >
        <div className="bg-gradient-to-br from-primary-50 to-emerald-100/50 rounded-2xl p-8 border border-primary-200/50">
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            {t('pages.about.cta')}
          </h2>
          <p className="text-slate-600 mb-5">
            {t('pages.about.ctaSubtitle')}
          </p>
          <LocaleLink
            to="/"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-primary-200 hover:shadow-lg hover:shadow-primary-200 transition-all duration-200"
          >
            {t('nav.playNow')}
          </LocaleLink>
        </div>
      </motion.div>
    </ContentLayout>
  );
}

export default About;
