import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ContentLayout } from '../components/layout/ContentLayout';
import { LocaleLink } from '../components/ui/LocaleLink';
import { faqItems } from '../data/faqData';
import { buildBreadcrumbJsonLd } from '../utils/breadcrumbs';
import { SITE_LAUNCH_DATE } from '../utils/schema';
import { UNIQUE_BATTLE_COUNT, ERA_COUNT } from '../data/siteStats';

const COUNTS = { battles: UNIQUE_BATTLE_COUNT, eras: ERA_COUNT };

type Category = 'all' | 'gameplay' | 'account' | 'technical' | 'content';

/** Bump when FAQ answers change so dateModified stays honest. */
const FAQ_UPDATED = '2026-09-26';

function FAQ() {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { t } = useTranslation();

  const categories: { value: Category; label: string }[] = [
    { value: 'all', label: t('pages.faq.categories.all') },
    { value: 'gameplay', label: t('pages.faq.categories.gameplay') },
    { value: 'account', label: t('pages.faq.categories.account') },
    { value: 'technical', label: t('pages.faq.categories.technical') },
    { value: 'content', label: t('pages.faq.categories.content') },
  ];

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return faqItems;
    return faqItems.filter(item => item.category === activeCategory);
  }, [activeCategory]);

  const toggleItem = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index));
  };

  // The FAQPage entity is the page itself (emitted by SEOHead with the
  // correct url/name); the questions are attached as its mainEntity.
  const pageExtra = useMemo(
    () => ({
      mainEntity: faqItems.map(item => ({
        '@type': 'Question',
        name: t(`faqItems.${item.id}.question`),
        acceptedAnswer: {
          '@type': 'Answer',
          text: t(`faqItems.${item.id}.answer`, COUNTS),
        },
      })),
    }),
    [t]
  );

  const jsonLd = useMemo(
    () =>
      buildBreadcrumbJsonLd([
        { name: 'Home', url: 'https://battleguess.app' },
        { name: 'FAQ', url: 'https://battleguess.app/faq' },
      ]),
    []
  );

  return (
    <ContentLayout
      title="FAQ – How BattleGuess Works | BattleGuess"
      description="Answers to common questions about BattleGuess, the free military history quiz: how to play, scoring, hints, the daily challenge and where the facts come from."
      canonical="https://battleguess.app/faq"
      path="/faq"
      pageType="FAQPage"
      pageName="BattleGuess FAQ"
      pageExtra={pageExtra}
      datePublished={SITE_LAUNCH_DATE}
      dateModified={FAQ_UPDATED}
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
          {t('pages.faq.title')}
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          {t('pages.faq.subtitle')}
        </p>
      </motion.div>

      {/* Category Filters */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex flex-wrap justify-center gap-2 mb-8"
      >
        {categories.map(cat => (
          <button
            key={cat.value}
            onClick={() => {
              setActiveCategory(cat.value);
              setOpenIndex(null);
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              activeCategory === cat.value
                ? 'bg-amber-500 text-white shadow-md shadow-amber-200'
                : 'bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-700 border border-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </motion.div>

      {/* FAQ List. Every answer is always in the DOM (collapsed with CSS, not
          conditionally rendered) so the pre-rendered HTML that search engines
          and AI crawlers read contains the full question-and-answer text. */}
      <div className="space-y-3 max-w-3xl mx-auto">
        {filteredItems.map((item, index) => {
          const isOpen = openIndex === index;
          const panelId = `faq-answer-${item.id}`;
          const buttonId = `faq-question-${item.id}`;
          return (
            <motion.div
              key={`${activeCategory}-${item.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
            >
              <h2 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className="font-semibold text-slate-800 pr-4 text-base">
                    {t(`faqItems.${item.id}.question`)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                      isOpen
                        ? 'bg-amber-500 text-white rotate-45'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    +
                  </span>
                </button>
              </h2>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {t(`faqItems.${item.id}.answer`, COUNTS)}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-16 text-center"
      >
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-8 border border-amber-200/50">
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            {t('pages.faq.cta')}
          </h2>
          <p className="text-slate-600 mb-5">
            {t('pages.faq.subtitle')}
          </p>
          <LocaleLink
            to="/"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-amber-200 hover:shadow-lg hover:shadow-amber-200 transition-all duration-200"
          >
            {t('pages.battles.playBattleGuess')}
          </LocaleLink>
        </div>
      </motion.div>
    </ContentLayout>
  );
}

export default FAQ;
