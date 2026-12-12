import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { getBattleById, allBattles, getCanonicalBattleByName } from '../data/battles';
import { battleFacts } from '../data/battleFacts';
import { battleImages } from '../data/battleImages';
import { battleCoordinates } from '../data/battleCoordinates';
import { battleCollections } from '../data/battleCollections';
import { guides } from '../data/guides';
import { battleSources } from '../data/battleSources';
import { battleDetails, wikipediaUrl } from '../data/battleDetails';
import { getBattleSong } from '../data/battleSongs';
import { battleSummary, buildBattleFaqs } from '../utils/battleFaqs';
import { BATTLE_CONTENT_UPDATED } from '../data/contentDates';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import {
  CREATOR_ID,
  ORGANIZATION_ID,
  SITE_LAUNCH_DATE,
  SITE_URL,
  isoYear,
  webPageId,
} from '../utils/schema';
import {
  parseBattleId,
  getBattleSlug,
  getEraDisplayName,
  getEraIcon,
  formatYear,
  withArticle,
  battleSeoTitle,
  truncateMetaDescription,
} from '../utils/battleHelpers';

const difficultyColors: Record<string, string> = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-red-100 text-red-700',
};

function formatReviewDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Battle names that already start with an article or "The" read badly after "the". */
function BattleDetail() {
  const { battleId } = useParams<{ battleId: string }>();
  const id = battleId ? parseBattleId(battleId) : NaN;
  const battle = !isNaN(id) ? getBattleById(id) : undefined;
  const { t } = useTranslation();

  const featuredCollections = useMemo(
    () => battle ? battleCollections.filter(c => c.battleIds.includes(battle.id)) : [],
    [battle]
  );

  // Matched by name so gameplay variants of a battle pick up its guides too.
  const featuredGuides = useMemo(
    () => battle
      ? guides.filter(g => g.relatedBattleIds.some(id => getBattleById(id)?.name === battle.name))
      : [],
    [battle]
  );

  const relatedBattles = useMemo(
    () => battle
      ? allBattles
          .filter(b => b.id !== battle.id && b.name !== battle.name && b.civilization === battle.civilization)
          .slice(0, 4)
      : [],
    [battle]
  );

  if (!battle) {
    return (
      <ContentLayout
        title="Battle Not Found | BattleGuess"
        description="The requested battle could not be found."
        canonical="https://battleguess.app/battles"
        robots="noindex, follow"
      >
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">
            {t('pages.battles.battleNotFound')}
          </h1>
          <p className="text-slate-500 mb-6">
            {t('pages.battles.battleNotFoundDesc')}
          </p>
          <LocaleLink
            to="/battles"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
          >
            &larr; {t('pages.battles.backToEncyclopedia')}
          </LocaleLink>
        </div>
      </ContentLayout>
    );
  }

  const fact = battleFacts[battle.id];
  const imageUrl = battleImages[battle.id];
  const details = battleDetails[battle.id];
  const coords = battleCoordinates[battle.id];
  const eraName = getEraDisplayName(battle.civilization);
  const yearLabel = formatYear(battle.year);
  const dateModified = BATTLE_CONTENT_UPDATED[battle.civilization];
  const sourceUrl = wikipediaUrl(battle, details);
  const song = getBattleSong(battle.id);

  // Some battles have gameplay variants that share a name (e.g. ids 31 and
  // 226 are both "Battle of Kadesh"). Point the canonical URL at the lowest-
  // ID entry so duplicates don't compete in search results.
  const canonicalBattle = getCanonicalBattleByName(battle.name) ?? battle;
  const canonicalSlug = getBattleSlug(canonicalBattle);
  const canonicalUrl = `${SITE_URL}/battles/${canonicalSlug}`;
  const canonicalPath = `/battles/${canonicalSlug}`;
  const articleId = `${canonicalUrl}#article`;
  const eventId = `${canonicalUrl}#event`;
  const absoluteImage = imageUrl ? `${SITE_URL}${imageUrl}` : undefined;

  const reference = battleSources[canonicalBattle.id];
  const date = reference?.date ?? yearLabel;
  const faqs = buildBattleFaqs(battle, details);
  const leadSentence = battleSummary(canonicalBattle, faqs[0].answer);
  const citations = [reference?.url, details?.wikipedia && sourceUrl].filter(Boolean);

  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'Home', url: SITE_URL },
    { name: 'Battle Encyclopedia', url: `${SITE_URL}/battles` },
    { name: battle.name, url: canonicalUrl },
  ]);

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': articleId,
    headline: `${battle.name} (${yearLabel})`,
    description: leadSentence,
    articleSection: eraName,
    inLanguage: 'en',
    isAccessibleForFree: true,
    mainEntityOfPage: { '@id': webPageId(canonicalUrl) },
    author: { '@id': CREATOR_ID },
    publisher: { '@id': ORGANIZATION_ID },
    datePublished: SITE_LAUNCH_DATE,
    dateModified,
    about: { '@id': eventId },
    temporalCoverage: isoYear(battle.year),
    spatialCoverage: {
      '@type': 'Place',
      name: battle.location,
      ...(coords && {
        geo: { '@type': 'GeoCoordinates', latitude: coords.lat, longitude: coords.lng },
      }),
    },
    ...(absoluteImage && {
      image: {
        '@type': 'ImageObject',
        url: absoluteImage,
        width: 1080,
        height: 1080,
        caption: `Artwork depicting the ${battle.name}`,
      },
    }),
    ...(citations.length && { citation: citations }),
  };

  // Deliberately not typed as Event: Google treats every Event as a ticketed,
  // attendable listing and flags missing offers, performer, address and
  // endDate, none of which exist for a historical battle. The date and place
  // live on the Article as temporalCoverage and spatialCoverage instead.
  const historicalEvent = {
    '@context': 'https://schema.org',
    '@type': 'Thing',
    '@id': eventId,
    name: battle.name,
    description: battle.description,
    ...(details?.wikipedia && { sameAs: sourceUrl }),
    subjectOf: { '@id': articleId },
  };

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    about: { '@id': eventId },
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const jsonLd = [breadcrumbs, article, historicalEvent, faqPage];

  return (
    <ContentLayout
      title={battleSeoTitle(battle, !!details?.result)}
      description={truncateMetaDescription(leadSentence)}
      canonical={canonicalUrl}
      path={canonicalPath}
      pageName={`${battle.name} (${yearLabel})`}
      pageExtra={{ mainEntity: { '@id': articleId }, primaryImageOfPage: absoluteImage }}
      datePublished={SITE_LAUNCH_DATE}
      dateModified={dateModified}
      speakable={['.battle-summary', '.battle-quick-facts', '.battle-faq']}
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
          to="/battles"
          className="inline-flex items-center gap-1 text-slate-500 hover:text-primary-600 text-sm font-medium transition-colors"
        >
          &larr; {t('pages.battles.backToEncyclopedia')}
        </LocaleLink>
      </motion.div>

      <article>
        {/* Battle Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1 rounded-full">
              {getEraIcon(battle.civilization)} {eraName}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                difficultyColors[battle.difficulty]
              }`}
            >
              {battle.difficulty}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">
            {battle.name}
          </h1>

          <p className="text-slate-500 text-lg mb-4">
            {date} &middot; {battle.location}
          </p>

          <p className="battle-summary text-slate-700 text-lg leading-relaxed">
            {leadSentence}
            {reference && <a className="text-sm font-semibold text-primary-800 underline ml-2" href={reference.url}>{reference.publisher}</a>}
          </p>
        </motion.header>

        {/* Quick Facts */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mb-8 battle-quick-facts"
          aria-labelledby="quick-facts-heading"
        >
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 id="quick-facts-heading" className="text-lg font-bold text-slate-700 mb-3">
              {battle.name}: quick facts
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
              <dt className="text-slate-500 font-medium">Date</dt>
              <dd className="text-slate-800 font-semibold">{date}</dd>
              <dt className="text-slate-500 font-medium">Location</dt>
              <dd className="text-slate-800">{battle.location}</dd>
              {details && (
                <>
                  <dt className="text-slate-500 font-medium">Belligerents</dt>
                  <dd className="text-slate-800">{details.belligerents}</dd>
                  {details.commanders && (
                    <>
                      <dt className="text-slate-500 font-medium">Commanders</dt>
                      <dd className="text-slate-800">{details.commanders}</dd>
                    </>
                  )}
                  <dt className="text-slate-500 font-medium">Result</dt>
                  <dd className="text-slate-800">{details.result}</dd>
                  {details.casualties && (
                    <>
                      <dt className="text-slate-500 font-medium">Casualties</dt>
                      <dd className="text-slate-800">{details.casualties}</dd>
                    </>
                  )}
                </>
              )}
              <dt className="text-slate-500 font-medium">Era</dt>
              <dd className="text-slate-800">{getEraIcon(battle.civilization)} {eraName}</dd>
              <dt className="text-slate-500 font-medium">Quiz difficulty</dt>
              <dd className="text-slate-800 capitalize">{battle.difficulty}</dd>
            </dl>
          </div>
        </motion.section>

        {coords && <LocaleLink className="block text-center font-semibold bg-primary-800 text-white rounded-xl py-3 mb-6 hover:bg-primary-700" to={`/?mode=map&battle=${battle.id}`}>Can you locate {withArticle(battle.name)} on the map? →</LocaleLink>}

        {/* Battle Image: the largest element on the page, so never lazy-loaded */}
        {imageUrl && (
          <motion.figure
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8 m-0"
          >
            <div className="rounded-2xl overflow-hidden shadow-md border border-slate-100">
              <img
                src={imageUrl}
                alt={`Isometric diorama of ${withArticle(battle.name)} (${yearLabel}, ${battle.location})${details?.commanders ? ` showing ${details.commanders}` : ''}`}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto object-cover"
                width={1080}
                height={1080}
              />
            </div>
            <figcaption className="text-xs text-slate-400 mt-2 text-center">
              AI-generated artwork made for the game; an artistic interpretation, not a historical image.
            </figcaption>
          </motion.figure>
        )}

        {/* What happened */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-8"
        >
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 battle-description">
            <h2 className="text-lg font-bold text-slate-700 mb-3">
              What happened at {withArticle(battle.name)}?
            </h2>
            <p className="text-slate-700 leading-relaxed text-lg">
              {battle.description}
            </p>
          </div>
        </motion.section>

        {/* Battle Fact */}
        {fact && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mb-8"
          >
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-6 border border-amber-200/50">
              <h2 className="text-lg font-bold text-amber-800 mb-2 flex items-center gap-2">
                <span aria-hidden="true">💡</span> {t('pages.battles.didYouKnow')}
              </h2>
              <p className="text-amber-900/80 leading-relaxed">
                {fact}
              </p>
            </div>
          </motion.section>
        )}

        {/* Common questions: answered from the labelled facts above */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.31 }}
          className="mb-8 battle-faq"
          aria-labelledby="battle-faq-heading"
        >
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 id="battle-faq-heading" className="text-lg font-bold text-slate-700 mb-4">
              {battle.name}: common questions
            </h2>
            <div className="space-y-4">
              {faqs.map(f => (
                <div key={f.question}>
                  <h3 className="font-semibold text-slate-800">{f.question}</h3>
                  <p className="text-slate-600 leading-relaxed mt-1">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Sources */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.33 }}
          className="mb-10"
        >
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-700 mb-2">Sources and further reading</h2>
            <ul className="text-slate-600 text-sm leading-relaxed list-disc pl-5 space-y-1">
              {reference && <li><a href={reference.url} className="text-primary-700 font-medium hover:underline">{reference.publisher} · {battle.name}</a> — dates and historical context</li>}
              <li>
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-700 font-medium hover:underline"
                >
                  {battle.name} on Wikipedia
                </a>
                {' '}for further reading.
              </li>
              {song && (
                <li>
                  Listen:{' '}
                  <a
                    href={song.url}
                    target="_blank"
                    rel="noopener"
                    className="text-primary-700 font-medium hover:underline"
                  >
                    &ldquo;{song.title}&rdquo;, a short song about {song.topic}
                  </a>
                  {' '}on BrainBeats, with lyrics and a quiz.
                </li>
              )}
              <li>
                How BattleGuess compiles and checks battle facts:{' '}
                <LocaleLink to="/about" className="text-primary-700 font-medium hover:underline">
                  see the About page
                </LocaleLink>
                .
              </li>
            </ul>
            <p className="text-xs text-slate-400 mt-3">
              Entry updated {formatReviewDate(dateModified)}.
            </p>
          </div>
        </motion.section>
      </article>

      {/* Featured In Collections */}
      {featuredCollections.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="mb-10"
        >
          <h2 className="text-lg font-bold text-slate-700 mb-3">{t('pages.battles.featuredIn')}</h2>
          <div className="flex flex-wrap gap-2">
            {featuredCollections.map(collection => (
              <LocaleLink
                key={collection.slug}
                to={`/collections/${collection.slug}`}
                className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-primary-300 rounded-xl px-4 py-2.5 shadow-sm hover:shadow-md transition-all duration-200 group"
              >
                <span className="text-lg">{collection.icon}</span>
                <span className="text-sm font-medium text-slate-700 group-hover:text-primary-700 transition-colors">
                  {collection.title}
                </span>
              </LocaleLink>
            ))}
          </div>
        </motion.div>
      )}

      {/* Guides that cover this battle */}
      {featuredGuides.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.37 }}
          className="mb-10"
        >
          <h2 className="text-lg font-bold text-slate-700 mb-3">Read more in our guides</h2>
          <ul className="space-y-2">
            {featuredGuides.map(g => (
              <li key={g.slug}>
                <LocaleLink
                  to={`/guides/${g.slug}`}
                  className="block bg-white rounded-xl px-4 py-3 shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
                >
                  <p className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors text-sm">
                    {g.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{g.description}</p>
                </LocaleLink>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Related Battles */}
      {relatedBattles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.39 }}
          className="mb-10"
        >
          <h2 className="text-lg font-bold text-slate-700 mb-3">More battles from {eraName}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedBattles.map(b => (
              <LocaleLink
                key={b.id}
                to={`/battles/${getBattleSlug(b)}`}
                className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
              >
                <span className="text-2xl flex-shrink-0">{getEraIcon(b.civilization)}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors text-sm truncate">
                    {b.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatYear(b.year)} &middot; {b.location}
                  </p>
                </div>
              </LocaleLink>
            ))}
          </div>
        </motion.div>
      )}

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="text-center"
      >
        <div className="bg-gradient-to-br from-primary-50 to-emerald-100/50 rounded-2xl p-8 border border-primary-200/50">
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            {t('pages.battles.canYouIdentify')}
          </h2>
          <p className="text-slate-600 mb-5">
            {t('pages.battles.putKnowledgeToTest')}
          </p>
          <LocaleLink
            to="/"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-primary-200 hover:shadow-lg hover:shadow-primary-200 transition-all duration-200"
          >
            {t('pages.battles.playBattleGuess')}
          </LocaleLink>
        </div>
      </motion.div>
    </ContentLayout>
  );
}

export default BattleDetail;
