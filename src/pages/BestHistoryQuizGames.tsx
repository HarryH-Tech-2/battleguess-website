import { ArticleQuiz } from '../components/game/ArticleQuiz';
import { quizzes } from '../data/quizzes';
import { motion } from 'framer-motion';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { CREATOR_ID, ORGANIZATION_ID, SITE_URL, webPageId } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT, ERA_COUNT } from '../data/siteStats';

const CANONICAL = `${SITE_URL}/guides/best-free-history-quiz-games`;
const PUBLISHED = '2026-09-26';
const UPDATED = '2026-09-26';

interface GameRow {
  name: string;
  url: string;
  format: string;
  subject: string;
  daily: string;
  cost: string;
  bestFor: string;
}

/**
 * Facts here are deliberately conservative and limited to what each game
 * publicly describes about itself. Re-check before editing: comparison pages
 * that misstate a competitor's features get flagged quickly.
 */
const GAMES: GameRow[] = [
  {
    name: 'BattleGuess',
    url: SITE_URL,
    format: 'Name the battle from a picture; hints cost points',
    subject: `Military history, ${UNIQUE_BATTLE_COUNT} battles across ${ERA_COUNT} eras`,
    daily: 'Yes, 5 battles, streak and leaderboard',
    cost: 'Free, no account needed',
    bestFor: 'Learning famous battles and testing recall of dates and places',
  },
  {
    name: 'Sporcle',
    url: 'https://www.sporcle.com/games/category/history',
    format: 'Timed list quizzes: type as many answers as you can',
    subject: 'Every subject; thousands of user-made history quizzes',
    daily: 'Yes, featured quizzes each day',
    cost: 'Free with ads; paid ad-free tier',
    bestFor: 'Fast recall drills (presidents, capitals, monarchs) and sheer variety',
  },
  {
    name: 'TimeGuessr',
    url: 'https://timeguessr.com',
    format: 'Guess the year and the location of a historical photograph',
    subject: 'Photographic history, mostly 19th and 20th century',
    daily: 'Yes, a daily set of 5 photos',
    cost: 'Free',
    bestFor: 'Visual detective work with real photographs',
  },
  {
    name: 'GeoGuessr',
    url: 'https://www.geoguessr.com',
    format: 'Drop a pin on the world map from a street-level view',
    subject: 'Geography rather than history',
    daily: 'Yes, daily challenge',
    cost: 'Limited free play; subscription for full access',
    bestFor: 'Geography fans; the model for most "guess the place" games',
  },
  {
    name: 'Wordle',
    url: 'https://www.nytimes.com/games/wordle/index.html',
    format: 'Guess a five-letter word in six tries',
    subject: 'Vocabulary, not history',
    daily: 'Yes, one puzzle a day for everyone',
    cost: 'Free',
    bestFor: 'The daily-puzzle habit that most of the games above imitate',
  },
  {
    name: 'History Quiz: Guess the Date',
    url: 'https://play.google.com/store/apps/details?id=com.harryhh.historydateguesser',
    format: 'Place historical events on a timeline',
    subject: 'World history dates',
    daily: 'Yes',
    cost: 'Free Android app',
    bestFor: 'Practising chronology on a phone; made by the BattleGuess developer',
  },
];

const FAQ = [
  {
    q: 'What is the best free history quiz game?',
    a: `It depends on what you want to practise. For military history and famous battles, BattleGuess shows you a picture of a battle and asks you to name it, with ${UNIQUE_BATTLE_COUNT} battles across ${ERA_COUNT} eras and a daily challenge. For rapid-fire recall of lists such as US presidents or English monarchs, Sporcle has thousands of free quizzes. For real historical photographs, TimeGuessr asks you to guess the year and place.`,
  },
  {
    q: 'Is there a history version of Wordle?',
    a: 'Several games borrow the Wordle format of one shared puzzle per day with a streak. BattleGuess\'s Daily Challenge gives everyone the same five battles each day and tracks a day streak. TimeGuessr offers a daily set of five photographs. None of them is a word game; what they share with Wordle is the once-a-day, same-for-everyone structure.',
  },
  {
    q: 'Is there a GeoGuessr for history?',
    a: 'TimeGuessr is the closest match: it uses real photographs and scores you on both the year and the location. BattleGuess is the equivalent for battles: instead of a street view you get an illustration of a battle, and instead of dropping a pin you name the battle, with hints about the era, the location and the outcome if you get stuck.',
  },
  {
    q: 'Which history quiz games work without an account?',
    a: 'BattleGuess, TimeGuessr and Wordle can all be played in a browser without signing up. Sporcle lets you play without an account but needs one to save scores. GeoGuessr requires an account and limits free play.',
  },
  {
    q: 'Are these games suitable for students?',
    a: `BattleGuess and TimeGuessr are free of paywalls and work on phones, tablets and laptops in a browser, which suits classrooms. Every BattleGuess battle has an encyclopedia page with the date, location, a short account of what happened and a link to further reading, so a wrong answer turns into a short lesson.`,
  },
];

function BestHistoryQuizGames() {
  const articleId = `${CANONICAL}#article`;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'Home', url: SITE_URL },
      { name: 'Guides', url: `${SITE_URL}/guides` },
      { name: 'Best Free History Quiz Games', url: CANONICAL },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': articleId,
      headline: 'The best free history quiz games, compared',
      description:
        'A comparison of free history and geography quiz games: BattleGuess, Sporcle, TimeGuessr, GeoGuessr and Wordle, by format, subject, daily mode and cost.',
      mainEntityOfPage: { '@id': webPageId(CANONICAL) },
      author: { '@id': CREATOR_ID },
      publisher: { '@id': ORGANIZATION_ID },
      datePublished: PUBLISHED,
      dateModified: UPDATED,
      inLanguage: 'en',
      isAccessibleForFree: true,
      about: GAMES.map(g => ({ '@type': 'SoftwareApplication', name: g.name, url: g.url, applicationCategory: 'GameApplication' })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${CANONICAL}#faq`,
      mainEntity: FAQ.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return (
    <ContentLayout
      title="Best Free History Quiz Games (2026): Compared | BattleGuess"
      description="Free history quiz games compared: BattleGuess, Sporcle, TimeGuessr, GeoGuessr and Wordle by format, subject, daily mode and cost, and which suits which player."
      canonical={CANONICAL}
      path="/guides/best-free-history-quiz-games"
      pageName="Best free history quiz games"
      pageExtra={{ mainEntity: { '@id': articleId } }}
      datePublished={PUBLISHED}
      dateModified={UPDATED}
      speakable={['.guide-summary']}
      jsonLd={jsonLd}
    >
      <article className="max-w-3xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600 mb-2">Guide</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
            The best free history quiz games, compared
          </h1>
          <p className="guide-summary text-slate-700 text-lg leading-relaxed">
            The best free history quiz game for most people is the one that matches how they like to
            learn: BattleGuess for naming famous battles from pictures, Sporcle for rapid-fire list
            quizzes, and TimeGuessr for dating real photographs. All three run in a browser, cost
            nothing, and have a daily mode. This guide compares them, plus GeoGuessr and Wordle, the
            two games most history quizzes are modelled on.
          </p>
          <p className="text-xs text-slate-400 mt-3">
            Written by the BattleGuess developer. Last updated 26 September 2026. Details about other
            games are taken from their public descriptions and may change.
          </p>
        </motion.header>

        <ArticleQuiz quiz={quizzes[0]} embedded />
        {/* Comparison table */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Comparison at a glance</h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm text-left">
              <caption className="sr-only">Free history quiz games compared by format, subject, daily mode and cost</caption>
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs tracking-wide">
                <tr>
                  <th scope="col" className="px-4 py-3">Game</th>
                  <th scope="col" className="px-4 py-3">How it plays</th>
                  <th scope="col" className="px-4 py-3">Subject</th>
                  <th scope="col" className="px-4 py-3">Daily mode</th>
                  <th scope="col" className="px-4 py-3">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {GAMES.map(g => (
                  <tr key={g.name} className={g.name === 'BattleGuess' ? 'bg-primary-50/50' : ''}>
                    <th scope="row" className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                      <a href={g.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {g.name}
                      </a>
                    </th>
                    <td className="px-4 py-3">{g.format}</td>
                    <td className="px-4 py-3">{g.subject}</td>
                    <td className="px-4 py-3">{g.daily}</td>
                    <td className="px-4 py-3">{g.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* Per-game sections */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-12 space-y-8"
        >
          <h2 className="text-2xl font-bold text-slate-800">Which one is right for you?</h2>
          {GAMES.map(g => (
            <div key={g.name} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-1">
                {g.name}: best for {g.bestFor.charAt(0).toLowerCase() + g.bestFor.slice(1)}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                <span className="font-medium text-slate-700">How it plays:</span> {g.format}.{' '}
                <span className="font-medium text-slate-700">Subject:</span> {g.subject}.{' '}
                <span className="font-medium text-slate-700">Daily mode:</span> {g.daily}.{' '}
                <span className="font-medium text-slate-700">Cost:</span> {g.cost}.
              </p>
            </div>
          ))}
        </motion.section>

        {/* How BattleGuess differs */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100"
        >
          <h2 className="text-2xl font-bold text-slate-800 mb-3">What makes BattleGuess different</h2>
          <ul className="list-disc pl-5 space-y-2 text-slate-600 leading-relaxed">
            <li>
              It is the only game on this list built around battles. Each round shows an illustration of
              a battle and asks you to name it; four progressive hints narrow the era, the place and the
              outcome, at a cost of points.
            </li>
            <li>
              Every wrong answer comes with a lesson. All {UNIQUE_BATTLE_COUNT} battles have an{' '}
              <LocaleLink to="/battles" className="text-primary-700 font-medium hover:underline">encyclopedia page</LocaleLink>{' '}
              with the date, location, belligerents, result and a link to further reading.
            </li>
            <li>
              Six ways to play{' '}
              <LocaleLink to="/modes/classic" className="text-primary-700 font-medium hover:underline">Classic</LocaleLink>,{' '}
              <LocaleLink to="/modes/daily" className="text-primary-700 font-medium hover:underline">Daily Challenge</LocaleLink>,{' '}
              <LocaleLink to="/modes/reverse-year" className="text-primary-700 font-medium hover:underline">Year mode</LocaleLink>,{' '}
              <LocaleLink to="/modes/campaign" className="text-primary-700 font-medium hover:underline">Campaign</LocaleLink>,{' '}
              <LocaleLink to="/modes/map" className="text-primary-700 font-medium hover:underline">Map</LocaleLink> and{' '}
              <LocaleLink to="/modes/challenge" className="text-primary-700 font-medium hover:underline">Challenge a friend</LocaleLink>.
            </li>
            <li>No account, no download and no paywall. An optional free account keeps your daily streak across devices.</li>
          </ul>
        </motion.section>

        {/* FAQ */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Common questions</h2>
          <div className="space-y-4">
            {FAQ.map(item => (
              <div key={item.q} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-2">{item.q}</h3>
                <p className="text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center"
        >
          <div className="bg-gradient-to-br from-primary-50 to-emerald-100/50 rounded-2xl p-8 border border-primary-200/50">
            <h2 className="text-xl font-bold text-slate-800 mb-2">Try today&apos;s Daily Challenge</h2>
            <p className="text-slate-600 mb-5">Five battles, the same for everyone, once a day. No sign-up needed.</p>
            <LocaleLink
              to="/modes/daily"
              className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-primary-200 hover:shadow-lg hover:shadow-primary-200 transition-all duration-200"
            >
              Play the Daily Challenge
            </LocaleLink>
          </div>
        </motion.div>
      </article>
    </ContentLayout>
  );
}

export default BestHistoryQuizGames;
