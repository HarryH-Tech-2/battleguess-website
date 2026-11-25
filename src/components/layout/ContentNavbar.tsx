import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { LocaleLink } from '../ui/LocaleLink';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { useLanguagePrefix } from '../../hooks/useLanguagePrefix';

export function ContentNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { t } = useTranslation();
  const { localePath } = useLanguagePrefix();

  const navLinks = [
    { to: '/modes', label: t('nav.gameModes') },
    { to: '/battles', label: t('nav.battles') },
    { to: '/collections', label: t('nav.collections') },
    { to: '/guides', label: t('nav.guides') },
    { to: '/faq', label: t('nav.faq') },
    { to: '/about', label: t('nav.about') },
  ];

  useEffect(() => {
    setMenuOpen(false); // eslint-disable-line react-hooks/set-state-in-effect -- close menu on navigation
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  return (
    <nav className="sticky top-0 z-50 bg-sheet/90 backdrop-blur-md border-b border-primary-900/10 shadow-[0_1px_0_rgba(168,132,58,0.25)]">
      <div className="max-w-6xl mx-auto px-4 h-14 sm:h-16 flex items-center justify-between">
        {/* Logo */}
        <LocaleLink to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary-800 rounded-lg flex items-center justify-center shadow-sheet ring-1 ring-brass-400/60 ring-offset-2 ring-offset-sheet">
            <svg className="w-5 h-5 text-brass-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
            </svg>
          </div>
          <span className="font-display text-[1.45rem] sm:text-[1.65rem] font-bold text-primary-900 tracking-wide leading-none">BattleGuess</span>
        </LocaleLink>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <LocaleLink
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname.startsWith(localePath(link.to))
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {link.label}
            </LocaleLink>
          ))}
          <LanguageSwitcher />
          <LocaleLink
            to="/"
            className="ml-2 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-md hover:shadow-lg"
          >
            {t('nav.playNow')}
          </LocaleLink>
        </div>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 md:hidden" ref={menuRef}>
          <LanguageSwitcher compact />
          <LocaleLink
            to="/"
            className="px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
          >
            {t('nav.play')}
          </LocaleLink>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="absolute top-full right-4 mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-2 overflow-hidden"
              >
                {navLinks.map(link => (
                  <LocaleLink
                    key={link.to}
                    to={link.to}
                    className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
                      location.pathname.startsWith(localePath(link.to))
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {link.label}
                  </LocaleLink>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}
