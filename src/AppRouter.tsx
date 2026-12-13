import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Outlet, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ensureLocaleLoaded, isSupportedLanguage, type SupportedLanguage } from './i18n';
import App from './App';

import { isTranslated } from './data/localizedRoutes';

const TranslatedGuides = lazy(() => import('./pages/TranslatedGuides'));
const Quizzes = lazy(() => import('./pages/Quizzes'));
const Teachers = lazy(() => import('./pages/Teachers'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const FAQ = lazy(() => import('./pages/FAQ'));
const About = lazy(() => import('./pages/About'));
const GameModes = lazy(() => import('./pages/GameModes'));
const GameModeDetail = lazy(() => import('./pages/GameModeDetail'));
const BattleEncyclopedia = lazy(() => import('./pages/BattleEncyclopedia'));
const BattleDetail = lazy(() => import('./pages/BattleDetail'));
const BattleCollections = lazy(() => import('./pages/BattleCollections'));
const BattleCollectionDetail = lazy(() => import('./pages/BattleCollectionDetail'));
const Stats = lazy(() => import('./pages/Stats'));
const BestHistoryQuizGames = lazy(() => import('./pages/BestHistoryQuizGames'));
const Guides = lazy(() => import('./pages/Guides'));
const GuideDetail = lazy(() => import('./pages/GuideDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

function GuideRoute() {
  const { lang, slug } = useParams();
  if ((lang === 'fr' || lang === 'es') && (!slug || isTranslated('/guides/' + slug))) return <TranslatedGuides />;
  return slug ? <GuideDetail /> : <Guides />;
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-50 to-green-100">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        <span className="text-primary-600 font-medium">Loading...</span>
      </div>
    </div>
  );
}

const OG_LOCALES: Record<string, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
};

function LanguageLayout() {
  const { lang } = useParams<{ lang?: string }>();
  const { i18n } = useTranslation();
  const targetLang: SupportedLanguage = lang && isSupportedLanguage(lang) ? lang : 'en';

  // Sync language from URL (handles back/forward navigation and direct URL access)
  useEffect(() => {
    let active = true;
    if (i18n.language !== targetLang) {
      // Non-English locales are code-split — load the chunk before switching
      // so components don't flash missing translation keys.
      ensureLocaleLoaded(targetLang).then(() => {
        if (active) i18n.changeLanguage(targetLang);
      });
    }

    // Keep <html lang> and og:locale in sync with the URL language so that
    // pre-rendered HTML exposes the correct language to crawlers.
    if (typeof document !== 'undefined') {
      document.documentElement.lang = targetLang;
      let ogLocale = document.querySelector('meta[property="og:locale"]') as HTMLMetaElement | null;
      if (!ogLocale) {
        ogLocale = document.createElement('meta');
        ogLocale.setAttribute('property', 'og:locale');
        document.head.appendChild(ogLocale);
      }
      ogLocale.content = OG_LOCALES[targetLang] ?? 'en_US';
    }
    return () => { active = false; };
  }, [targetLang, i18n]);

  return <Outlet />;
}

const contentRoutes = (
  <>
    <Route index element={<App />} />
    <Route path="quizzes/:slug?" element={<Quizzes />} />
    <Route path="teachers" element={<Teachers />} />
    <Route path="leaderboard" element={<Leaderboard />} />
    <Route path="faq" element={<FAQ />} />
    <Route path="about" element={<About />} />
    <Route path="modes" element={<GameModes />} />
    <Route path="modes/:modeId" element={<GameModeDetail />} />
    <Route path="battles" element={<BattleEncyclopedia />} />
    <Route path="battles/:battleId" element={<BattleDetail />} />
    <Route path="collections" element={<BattleCollections />} />
    <Route path="collections/:slug" element={<BattleCollectionDetail />} />
    <Route path="stats" element={<Stats />} />
    <Route path="guides" element={<GuideRoute />} />
    <Route path="guides/best-free-history-quiz-games" element={<BestHistoryQuizGames />} />
    <Route path="guides/:slug" element={<GuideRoute />} />
    <Route path="*" element={<NotFound />} />
  </>
);

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* English (default, no prefix) */}
        <Route element={<LanguageLayout />}>
          {contentRoutes}
        </Route>

        {/* Language-prefixed routes (fr, es) */}
        <Route path=":lang" element={<LanguageLayout />}>
          {contentRoutes}
        </Route>
      </Routes>
    </Suspense>
  );
}
