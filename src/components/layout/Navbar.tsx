import { lazy, Suspense, useState, useRef, useEffect, useCallback } from 'react';
import { analytics } from '../../utils/analytics';
import { useNavScrolled } from './useNavScrolled';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { DailyStreakBadge } from '../game/DailyStreakBadge';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { LocaleLink } from '../ui/LocaleLink';
import { useAuth } from '../../contexts/AuthContext';

// Lazy — Navbar renders on every page, but the auth modal should not ship
// in the critical-path bundle.
const SignUpModal = lazy(() => import('../auth/SignUpModal').then(m => ({ default: m.SignUpModal })));

interface NavbarProps {
  buyMeACoffeeUrl?: string;
  dailyStreak?: number;
  onOpenStats?: () => void;
  onOpenAchievements?: () => void;
  achievementCount?: { unlocked: number; total: number };
  onLogoClick?: () => void;
}

export function Navbar({ buyMeACoffeeUrl = 'https://buymeacoffee.com/harryhh', dailyStreak, onOpenStats, onOpenAchievements, achievementCount, onLogoClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const openAuthModal = () => {
    analytics.signUpPromptClick('navbar');
    setShowAuthModal(true);
  };
  const menuRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const { user, isAuthenticated, signOut } = useAuth();
  const [welcomeName, setWelcomeName] = useState<string | null>(null);

  const handleAuthSuccess = useCallback(() => {
    setShowAuthModal(false);
    // Grab the name from localStorage since state may not have updated yet
    try {
      const stored = localStorage.getItem('battleguess-auth-user');
      if (stored) {
        const parsed = JSON.parse(stored) as { name?: string };
        setWelcomeName(parsed.name?.split(' ')[0] ?? 'there');
      }
    } catch {
      setWelcomeName('there');
    }
  }, []);

  // Auto-dismiss welcome toast
  useEffect(() => {
    if (!welcomeName) return;
    const timer = setTimeout(() => setWelcomeName(null), 3500);
    return () => clearTimeout(timer);
  }, [welcomeName]);

  // Close menu on click outside
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  const scrolled = useNavScrolled();

  return (
    <>
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="nav-cine sticky top-0 z-50"
      data-scrolled={scrolled ? '' : undefined}
    >
      <div className="container mx-auto px-3 sm:px-4 lg:px-8 max-w-3xl lg:max-w-4xl xl:max-w-5xl">
        <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
          {/* Logo & Title */}
          <motion.div
            className="flex items-center gap-2 sm:gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            onClick={onLogoClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onLogoClick?.(); }}
          >
            {/* Animated Logo */}
            <div className="relative">
              <motion.div
                className="nav-cine__crest relative w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center"
                whileHover={{ rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.4 }}
              >
                <svg
                  className="w-6 h-6 sm:w-7 sm:h-7 text-brass-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                  />
                </svg>
              </motion.div>
            </div>

            {/* Title */}
            <div>
              <p
                className="nav-cine__wordmark font-display text-[1.35rem] sm:text-[1.75rem] font-bold uppercase leading-none"
              >
                BattleGuess
              </p>
            </div>
          </motion.div>

          {/* Right side */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Daily Streak Badge - always visible */}
            {dailyStreak !== undefined && dailyStreak > 0 && (
              <DailyStreakBadge
                streak={dailyStreak}
                title={isAuthenticated
                  ? `${dailyStreak}-day Daily Challenge streak`
                  : `${dailyStreak}-day streak, saved in this browser only. Sign up to keep it.`}
              />
            )}

            {/* Icon buttons - hidden on mobile, shown on sm+ */}
            <div className="hidden sm:flex items-center gap-1.5 sm:gap-3">
              {/* Stats button */}
              {onOpenStats && (
                <motion.button
                  onClick={onOpenStats}
                  className="p-2 sm:p-2.5 rounded-xl nav-cine__icon transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="View stats"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </motion.button>
              )}

              {/* Leaderboard */}
              <LocaleLink
                to="/leaderboard"
                className="p-2 sm:p-2.5 rounded-xl nav-cine__icon transition-colors"
                title={t('nav.leaderboard')}
                aria-label={t('nav.leaderboard')}
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4zm0 2H4v1a3 3 0 003 3m10-4h3v1a3 3 0 01-3 3" />
                </svg>
              </LocaleLink>

              {/* Achievements button */}
              {onOpenAchievements && (
                <motion.button
                  onClick={onOpenAchievements}
                  className="relative p-2 rounded-xl nav-cine__icon transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="View achievements"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  {achievementCount && achievementCount.unlocked > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {achievementCount.unlocked}
                    </span>
                  )}
                </motion.button>
              )}
            </div>

            {/* Desktop-only items */}
            <div className="hidden sm:flex items-center gap-3">
              {/* Language switcher */}
              <LanguageSwitcher tone="dark" />

              {/* X (Twitter) link */}
              <motion.a
                href="https://x.com/HarryHH1993"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl nav-cine__icon transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title={t('navbar.twitter')}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </motion.a>

              {/* Buy me a coffee */}
              <motion.a
                href={buyMeACoffeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#FFDD00] hover:bg-[#FFCC00] text-gray-900 font-semibold px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.98 }}
                title="Buy me a coffee"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.216 6.415l-.132-.666c-.119-.598-.388-1.163-1.001-1.379-.197-.069-.42-.098-.57-.241-.152-.143-.196-.366-.231-.572-.065-.378-.125-.756-.192-1.133-.057-.325-.102-.69-.25-.987-.195-.4-.597-.634-.996-.788a5.723 5.723 0 00-.626-.194c-1-.263-2.05-.36-3.077-.416a25.834 25.834 0 00-3.7.062c-.915.083-1.88.184-2.75.5-.318.116-.646.256-.888.501-.297.302-.393.77-.177 1.146.154.267.415.456.692.58.36.162.737.284 1.123.366 1.075.238 2.189.331 3.287.37 1.218.05 2.437.01 3.65-.118.299-.033.598-.073.896-.119.352-.054.578-.513.474-.834-.124-.383-.457-.531-.834-.473-.466.074-.96.108-1.382.146-1.177.08-2.358.082-3.536.006a22.228 22.228 0 01-1.157-.107c-.086-.01-.18-.025-.258-.036-.243-.036-.484-.08-.724-.13-.111-.027-.111-.185 0-.212h.005c.277-.06.557-.108.838-.147h.002c.131-.009.263-.032.394-.048a25.076 25.076 0 013.426-.12c.674.019 1.347.067 2.017.144l.228.031c.267.04.533.088.798.145.392.085.895.113 1.07.542.055.137.08.288.111.431l.319 1.484a.237.237 0 01-.199.284h-.003c-.037.006-.075.01-.112.015a36.704 36.704 0 01-4.743.295 37.059 37.059 0 01-4.699-.304c-.14-.017-.293-.042-.417-.06-.326-.048-.649-.108-.973-.161-.393-.065-.768-.032-1.123.161-.29.16-.527.404-.675.701-.154.316-.199.66-.267 1-.069.34-.176.707-.135 1.056.087.753.613 1.365 1.37 1.502a39.69 39.69 0 0011.343.376.483.483 0 01.535.53l-.071.697-1.018 9.907c-.041.41-.047.832-.125 1.237-.122.637-.553 1.028-1.182 1.171-.577.131-1.165.2-1.756.205-.656.004-1.31-.025-1.966-.022-.699.004-1.556-.06-2.095-.58-.475-.458-.54-1.174-.605-1.793l-.731-7.013-.322-3.094c-.037-.351-.286-.695-.678-.678-.336.015-.718.3-.678.679l.228 2.185.949 9.112c.147 1.344 1.174 2.068 2.446 2.272.742.12 1.503.144 2.257.156.966.016 1.942.053 2.892-.122 1.408-.258 2.465-1.198 2.616-2.657.34-3.332.683-6.663 1.024-9.995l.215-2.087a.484.484 0 01.39-.426c.402-.078.787-.212 1.074-.518.455-.488.546-1.124.385-1.766zm-1.478.772c-.145.137-.363.201-.578.233-2.416.359-4.866.54-7.308.46-1.748-.06-3.477-.254-5.207-.498-.17-.024-.353-.055-.47-.18-.22-.236-.111-.71.17-.82.19-.074.4-.088.61-.098.316-.014.633.003.949.011.965.024 1.93-.043 2.894-.091 2.279-.114 4.56-.102 6.837.091.278.024.556.063.832.107.218.034.464.089.597.254.164.203.106.584-.326.531z"/>
                </svg>
              </motion.a>

              {/* Login / User menu */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <motion.button
                    onClick={signOut}
                    className="text-sm nav-cine__text text-white/90 hover:text-brass-200 font-semibold transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {t('navbar.signOut')}
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  onClick={openAuthModal}
                  className="nav-cine__cta inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200"
                  whileHover={{ scale: 1.05, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>{t('navbar.loginRegister')}</span>
                </motion.button>
              )}
            </div>

            {/* Mobile burger menu */}
            <div className="relative sm:hidden" ref={menuRef}>
              <motion.button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl nav-cine__icon transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </motion.button>

              <AnimatePresence>
                {mobileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-primary-100 overflow-hidden z-50"
                  >
                    {/* Stats */}
                    {onOpenStats && (
                      <button
                        onClick={() => { onOpenStats(); setMobileMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span className="font-medium">Stats</span>
                      </button>
                    )}

                    {/* Leaderboard */}
                    <LocaleLink
                      to="/leaderboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4zm0 2H4v1a3 3 0 003 3m10-4h3v1a3 3 0 01-3 3" />
                      </svg>
                      <span className="font-medium">{t('nav.leaderboard')}</span>
                    </LocaleLink>

                    {/* Achievements */}
                    {onOpenAchievements && (
                      <button
                        onClick={() => { onOpenAchievements(); setMobileMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                        <span className="font-medium">Achievements</span>
                        {achievementCount && achievementCount.unlocked > 0 && (
                          <span className="ml-auto bg-primary-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {achievementCount.unlocked}
                          </span>
                        )}
                      </button>
                    )}

                    {/* Language switcher */}
                    <div className="px-4 py-2.5">
                      <LanguageSwitcher compact />
                    </div>

                    <div className="border-t border-gray-100" />

                    {/* Twitter / X */}
                    <a
                      href="https://x.com/HarryHH1993"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      <span className="font-medium">Follow on X</span>
                    </a>

                    {/* Buy me a coffee */}
                    <a
                      href={buyMeACoffeeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-gray-900 bg-[#FFDD00]/20 hover:bg-[#FFDD00]/40 transition-colors"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.216 6.415l-.132-.666c-.119-.598-.388-1.163-1.001-1.379-.197-.069-.42-.098-.57-.241-.152-.143-.196-.366-.231-.572-.065-.378-.125-.756-.192-1.133-.057-.325-.102-.69-.25-.987-.195-.4-.597-.634-.996-.788a5.723 5.723 0 00-.626-.194c-1-.263-2.05-.36-3.077-.416a25.834 25.834 0 00-3.7.062c-.915.083-1.88.184-2.75.5-.318.116-.646.256-.888.501-.297.302-.393.77-.177 1.146.154.267.415.456.692.58.36.162.737.284 1.123.366 1.075.238 2.189.331 3.287.37 1.218.05 2.437.01 3.65-.118.299-.033.598-.073.896-.119.352-.054.578-.513.474-.834-.124-.383-.457-.531-.834-.473-.466.074-.96.108-1.382.146-1.177.08-2.358.082-3.536.006a22.228 22.228 0 01-1.157-.107c-.086-.01-.18-.025-.258-.036-.243-.036-.484-.08-.724-.13-.111-.027-.111-.185 0-.212h.005c.277-.06.557-.108.838-.147h.002c.131-.009.263-.032.394-.048a25.076 25.076 0 013.426-.12c.674.019 1.347.067 2.017.144l.228.031c.267.04.533.088.798.145.392.085.895.113 1.07.542.055.137.08.288.111.431l.319 1.484a.237.237 0 01-.199.284h-.003c-.037.006-.075.01-.112.015a36.704 36.704 0 01-4.743.295 37.059 37.059 0 01-4.699-.304c-.14-.017-.293-.042-.417-.06-.326-.048-.649-.108-.973-.161-.393-.065-.768-.032-1.123.161-.29.16-.527.404-.675.701-.154.316-.199.66-.267 1-.069.34-.176.707-.135 1.056.087.753.613 1.365 1.37 1.502a39.69 39.69 0 0011.343.376.483.483 0 01.535.53l-.071.697-1.018 9.907c-.041.41-.047.832-.125 1.237-.122.637-.553 1.028-1.182 1.171-.577.131-1.165.2-1.756.205-.656.004-1.31-.025-1.966-.022-.699.004-1.556-.06-2.095-.58-.475-.458-.54-1.174-.605-1.793l-.731-7.013-.322-3.094c-.037-.351-.286-.695-.678-.678-.336.015-.718.3-.678.679l.228 2.185.949 9.112c.147 1.344 1.174 2.068 2.446 2.272.742.12 1.503.144 2.257.156.966.016 1.942.053 2.892-.122 1.408-.258 2.465-1.198 2.616-2.657.34-3.332.683-6.663 1.024-9.995l.215-2.087a.484.484 0 01.39-.426c.402-.078.787-.212 1.074-.518.455-.488.546-1.124.385-1.766zm-1.478.772c-.145.137-.363.201-.578.233-2.416.359-4.866.54-7.308.46-1.748-.06-3.477-.254-5.207-.498-.17-.024-.353-.055-.47-.18-.22-.236-.111-.71.17-.82.19-.074.4-.088.61-.098.316-.014.633.003.949.011.965.024 1.93-.043 2.894-.091 2.279-.114 4.56-.102 6.837.091.278.024.556.063.832.107.218.034.464.089.597.254.164.203.106.584-.326.531z"/>
                      </svg>
                      <span className="font-medium">Buy me a coffee</span>
                    </a>

                    <div className="border-t border-gray-100" />

                    {/* Login / User */}
                    {isAuthenticated ? (
                      <button
                        onClick={() => { signOut(); setMobileMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span className="font-medium">{t('navbar.signOut')}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => { openAuthModal(); setMobileMenuOpen(false); }}
                        className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium">{t('navbar.loginRegister')}</span>
                      </button>
                    )}

                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>

    {/* Auth modal */}
    {showAuthModal && (
      <Suspense fallback={null}>
        <SignUpModal
          isOpen={showAuthModal}
          placement="navbar"
          onDismiss={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      </Suspense>
    )}

    {/* Welcome toast */}
    <AnimatePresence>
      {welcomeName && (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-white border border-primary-200 shadow-lg rounded-xl px-5 py-3 flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-emerald-500 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-gray-800">
            Welcome, {welcomeName}!
          </span>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
