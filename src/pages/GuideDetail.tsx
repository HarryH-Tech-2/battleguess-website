import { GuideComparison } from '../components/guides/GuideComparison';
import { ArticleQuiz } from '../components/game/ArticleQuiz';
import { quizForGuide } from '../data/quizzes';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { renderParagraphs, renderInline, guidePlainText } from '../components/guides/GuideProse';
import { getGuideBySlug, guides } from '../data/guides';
import { getBattleById } from '../data/battles';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { CREATOR_ID, ORGANIZATION_ID, SITE_URL, webPageId } from '../utils/schema';
import { getBattleSlug, formatYear, getEraIcon } from '../utils/battleHelpers';

/** Rendered dimensions of the hero images under /public/guides. */
const IMAGE_SIZES: Record<string, { width: number; height: number }> = {
  '/guides/battlefield-tactics.webp': { width: 1024, height: 570 },
  '/guides/beginners-guide.webp': { width: 1024, height: 632 },
  '/guides/decisive-battles.webp': { width: 1024, height: 265 },
  '/guides/military-commanders.webp': { width: 1024, height: 681 },
  '/guides/naval-battles.webp': { width: 1024, height: 639 },
  '/guides/rome-vs-greece.webp': { width: 1024, height: 536 },
  '/guides/samurai-battles.webp': { width: 1024, height: 574 },
  '/guides/women-military-history.webp': { width: 670, height: 1024 },
  '/guides/wwii-turning-points.webp': { width: 1024, height: 510 },
  '/guides/ancient-warfare.webp': { width: 1024, height: 766 },
  '/guides/latin-american-independence.webp': { width: 1024, height: 640 },
  '/guides/cavalry-evolution.webp': { width: 1024, height: 572 },
};

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function GuideDetail() {
  const { slug } = useParams<{ slug: string }>();
  const guide = slug ? getGuideBySlug(slug) : undefined;

  // Shared across the whole article so each battle is auto-linked once.
  const seen = useMemo(() => new Set<number>(), [guide]); // eslint-disable-line react-hooks/exhaustive-deps

  const relatedBattles = useMemo(
    () =>
      guide
        ? guide.relatedBattleIds
            .map(id => getBattleById(id))
            .filter((b): b is NonNullable<typeof b> => b !== undefined)
        : [],
    [guide]
  );

  const moreGuides = useMemo(
    () => (guide ? guides.filter(g => g.slug !== guide.slug).slice(0, 4) : []),
    [guide]
  );

  if (!guide) {
    return (
      <ContentLayout
        title="Guide Not Found | BattleGuess"
        description="The requested guide could not be found."
        canonical={`${SITE_URL}/guides`}
        robots="noindex, follow"
      >
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📝</div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">Guide not found</h1>
          <p className="text-slate-500 mb-6">That guide does not exist or has moved.</p>
          <LocaleLink to="/guides" className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold">
            &larr; All guides
          </LocaleLink>
        </div>
      </ContentLayout>
    );
  }

  const canonical = `${SITE_URL}/guides/${guide.slug}`;
  const articleId = `${canonical}#article`;
  const absoluteImage = `${SITE_URL}${guide.image}`;
  const size = IMAGE_SIZES[guide.image] ?? { width: 1024, height: 576 };

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: 'Home', url: SITE_URL },
      { name: 'Guides', url: `${SITE_URL}/guides` },
      { name: guide.title, url: canonical },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': articleId,
      headline: guide.title,
      description: guide.description,
      mainEntityOfPage: { '@id': webPageId(canonical) },
      author: { '@id': CREATOR_ID },
      publisher: { '@id': ORGANIZATION_ID },
      datePublished: guide.datePublished,
      dateModified: guide.dateModified,
      inLanguage: 'en',
      isAccessibleForFree: true,
      keywords: guide.tags.join(', '),
      image: { '@type': 'ImageObject', url: absoluteImage, width: size.width, height: size.height },
      citation: guide.sources.map(s => s.url),
      about: relatedBattles.map(b => ({ '@id': `${SITE_URL}/battles/${getBattleSlug(b)}#event` })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: guide.faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: guidePlainText(f.answer) },
      })),
    },
  ];

  return (
    <ContentLayout
      title={(() => {
        const t = guide.seoTitle ?? guide.title;
        return `${t} | BattleGuess`.length <= 60 ? `${t} | BattleGuess` : t;
      })()}
      description={guide.description}
      canonical={canonical}
      path={`/guides/${guide.slug}`}
      pageName={guide.title}
      pageExtra={{ mainEntity: { '@id': articleId }, primaryImageOfPage: absoluteImage }}
      datePublished={guide.datePublished}
      dateModified={guide.dateModified}
      speakable={['.guide-lead']}
      jsonLd={jsonLd}
    >
      <article className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <LocaleLink to="/guides" className="inline-flex items-center gap-1 text-slate-500 hover:text-primary-600 text-sm font-medium mb-4">
            &larr; All guides
          </LocaleLink>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600 mb-2">Guide</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4 leading-tight">{guide.title}</h1>
          <p className="text-sm text-slate-500 mb-5">
            By{' '}
            <LocaleLink to="/about#creator" className="font-medium text-slate-700 hover:text-primary-700 hover:underline" rel="author">
              Harry H
            </LocaleLink>
            , developer of BattleGuess &middot; Published {formatDate(guide.datePublished)} &middot; Updated{' '}
            <time dateTime={guide.dateModified}>{formatDate(guide.dateModified)}</time> &middot; {guide.readTime}
          </p>
          <p className="guide-lead text-slate-700 text-lg leading-relaxed">{renderInline(guide.lead, seen, 'lead')}</p>
        </motion.header>

        <ArticleQuiz key={guide.slug} quiz={quizForGuide(guide.slug, guide.relatedBattleIds, guide.title)} embedded />
        <GuideComparison slug={guide.slug} />

        {/* Hero image */}
        <motion.figure
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-8 m-0"
        >
          <div className="rounded-2xl overflow-hidden shadow-md border border-slate-100 bg-slate-100">
            <img
              src={guide.image}
              alt={guide.imageAlt}
              width={size.width}
              height={size.height}
              fetchPriority="high"
              decoding="async"
              className="w-full h-auto object-cover max-h-[28rem]"
            />
          </div>
          <figcaption className="text-xs text-slate-400 mt-2 text-center">
            AI-generated illustration made for BattleGuess; an artistic interpretation, not a historical image.
          </figcaption>
        </motion.figure>

        {/* Key takeaways */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8 bg-primary-50/70 border border-primary-100 rounded-2xl p-5 sm:p-6"
          aria-labelledby="key-takeaways"
        >
          <h2 id="key-takeaways" className="text-sm font-bold text-primary-700 uppercase tracking-wider mb-3">
            Key takeaways
          </h2>
          <ul className="space-y-2">
            {guide.keySummary.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-700 leading-relaxed">
                <span className="text-primary-500 mt-1 flex-shrink-0" aria-hidden="true">
                  &#10003;
                </span>
                <span>{renderInline(point, seen, `ks${i}`)}</span>
              </li>
            ))}
          </ul>
        </motion.section>

        {/* Contents */}
        <nav aria-label="In this guide" className="mb-10 bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-100">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">In this guide</h2>
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm list-decimal pl-5">
            {guide.sections.map(section => (
              <li key={section.heading}>
                <a href={`#${slugify(section.heading)}`} className="text-slate-600 hover:text-primary-700 hover:underline">
                  {section.heading}
                </a>
              </li>
            ))}
            <li>
              <a href="#faq" className="text-slate-600 hover:text-primary-700 hover:underline">Common questions</a>
            </li>
            <li>
              <a href="#sources" className="text-slate-600 hover:text-primary-700 hover:underline">Sources and further reading</a>
            </li>
          </ol>
        </nav>

        <p className="mb-7 text-primary-800"><a href="#play" className="underline font-semibold">Try the illustrated quiz</a> · <LocaleLink className="underline" to="/modes/map">Explore Map mode</LocaleLink></p>
        {/* Sections */}
        <div className="space-y-10 mb-12">
          {guide.sections.map((section, index) => (
            <motion.section
              key={section.heading}
              id={slugify(section.heading)}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(0.1 + index * 0.04, 0.4) }}
              className="scroll-mt-24"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-3">{section.heading}</h2>
              {renderParagraphs(section.content, seen, `s${index}`)}
              {section.bullets && section.bullets.length > 0 && section.ordered && (
                <ol className="mt-3 space-y-2 list-decimal pl-6 marker:text-primary-600 marker:font-semibold">
                  {section.bullets.map((item, i) => (
                    <li key={i} className="text-slate-700 leading-relaxed pl-1">
                      {renderInline(item, seen, `s${index}b${i}`)}
                    </li>
                  ))}
                </ol>
              )}
              {section.bullets && section.bullets.length > 0 && !section.ordered && (
                <ul className="mt-3 space-y-2">
                  {section.bullets.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700 leading-relaxed">
                      <span className="text-primary-500 mt-1.5 flex-shrink-0" aria-hidden="true">
                        &#8226;
                      </span>
                      <span>{renderInline(item, seen, `s${index}b${i}`)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.section>
          ))}
        </div>

        {/* Battles in this guide */}
        {relatedBattles.length > 0 && (
          <section className="mb-12" aria-labelledby="guide-battles">
            <h2 id="guide-battles" className="text-xl font-bold text-slate-800 mb-1">
              Battles in this guide
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Each links to its encyclopedia entry with the date, belligerents, result and further reading.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedBattles.map(b => (
                <LocaleLink
                  key={b.id}
                  to={`/battles/${getBattleSlug(b)}`}
                  className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
                >
                  <span className="text-2xl flex-shrink-0" aria-hidden="true">{getEraIcon(b.civilization)}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors text-sm truncate">{b.name}</p>
                    <p className="text-xs text-slate-400">
                      {formatYear(b.year)} &middot; {b.location}
                    </p>
                  </div>
                </LocaleLink>
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="mb-12 scroll-mt-24" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-xl font-bold text-slate-800 mb-4">Common questions</h2>
          <div className="space-y-4">
            {guide.faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-100">
                <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-2">{faq.question}</h3>
                <p className="text-slate-600 leading-relaxed">{renderInline(faq.answer, seen, `faq${i}`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sources */}
        <section id="sources" className="mb-12 scroll-mt-24 bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-100" aria-labelledby="sources-heading">
          <h2 id="sources-heading" className="text-xl font-bold text-slate-800 mb-2">Sources and further reading</h2>
          <p className="text-sm text-slate-500 mb-4">
            This guide was compiled from the works below and standard reference accounts. Battle pages linked in the
            text carry their own sources. Corrections are welcome via the{' '}
            <LocaleLink to="/about#contact" className="text-primary-700 hover:underline">contact details</LocaleLink>.
          </p>
          <ul className="space-y-2 text-sm">
            {guide.sources.map(s => (
              <li key={s.url} className="text-slate-700 leading-relaxed">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary-700 font-medium hover:underline">
                  {s.title}
                </a>
                {s.note && <span className="text-slate-500">: {s.note}</span>}
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <div className="bg-gradient-to-br from-primary-50 to-emerald-100/50 rounded-2xl p-8 border border-primary-200/50 text-center mb-12">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Can you name these battles from a picture?</h2>
          <p className="text-slate-600 mb-5"><a href="#play" className="underline">Play this guide’s quiz</a> or try today’s Daily Challenge.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <LocaleLink to="/modes/daily" className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-primary-200 transition-all">
              Play the Daily Challenge
            </LocaleLink>
            <LocaleLink to="/modes/classic" className="inline-flex items-center gap-2 bg-white hover:bg-primary-50 text-primary-700 font-semibold px-6 py-3 rounded-xl border border-primary-200 transition-all">
              Classic mode
            </LocaleLink>
          </div>
        </div>

        {/* More guides */}
        {moreGuides.length > 0 && (
          <section aria-labelledby="more-guides">
            <h2 id="more-guides" className="text-xl font-bold text-slate-800 mb-4">More guides</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {moreGuides.map(g => (
                <LocaleLink
                  key={g.slug}
                  to={`/guides/${g.slug}`}
                  className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all duration-200 group block"
                >
                  <h3 className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors text-sm leading-snug">{g.title}</h3>
                  <p className="text-slate-400 text-xs mt-1">{g.readTime}</p>
                </LocaleLink>
              ))}
            </div>
          </section>
        )}
      </article>
    </ContentLayout>
  );
}

export default GuideDetail;
