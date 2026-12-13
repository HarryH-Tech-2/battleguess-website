import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { battleFacts } from '../../data/battleFacts';
import { UNIQUE_BATTLE_COUNT, ERA_COUNT } from '../../data/siteStats';
import { LocaleLink } from '../ui/LocaleLink';

const TEASER_COUNT = 20;

export function Footer() {
  const [currentFactIndex, setCurrentFactIndex] = useState(
    () => Math.floor(Math.random() * TEASER_COUNT)
  );
  const [scanLinePos, setScanLinePos] = useState(0);
  const animFrameRef = useRef<number>(0);
  const { t } = useTranslation();

  // Rotate facts
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFactIndex(prev => (prev + 1) % TEASER_COUNT);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Radar scan line animation
  useEffect(() => {
    let start: number | null = null;
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      setScanLinePos((elapsed * 0.02) % 100);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  const totalBattles = UNIQUE_BATTLE_COUNT;
  const totalFacts = Object.keys(battleFacts).length;
  const eras = ERA_COUNT;

  return (
    <div className="relative py-8 px-4">
      {/* Radar scan line */}
      <div
        className="absolute top-0 h-full w-px opacity-30 pointer-events-none"
        style={{
          left: `${scanLinePos}%`,
          background: 'linear-gradient(to bottom, transparent, #d6b96f, transparent)',
          boxShadow: '0 0 8px #d6b96f80',
        }}
      />

      <div className="max-w-4xl mx-auto space-y-5">
        {/* Battle intel ticker */}
        <div className="relative overflow-hidden">
          <div className="flex items-center gap-3 mb-3 justify-center">
            {/* Blinking dot */}
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brass-300 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brass-400" />
            </span>
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-brass-200">
              {t('footer.battleIntelFeed')}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentFactIndex}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{ duration: 0.5 }}
              className="relative text-center"
            >
              <p className="text-lg sm:text-2xl text-white/95 leading-relaxed max-w-3xl mx-auto">
                {t(`footerTeasers.${currentFactIndex}`)}
              </p>
            </motion.div>
          </AnimatePresence>

        </div>

        {/* Divider with crosshairs */}
        <div className="flex items-center gap-3 opacity-50">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-brass-300/70" />
          <svg className="w-3.5 h-3.5 text-brass-300" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="6" cy="6" r="4" />
            <line x1="6" y1="0" x2="6" y2="3" />
            <line x1="6" y1="9" x2="6" y2="12" />
            <line x1="0" y1="6" x2="3" y2="6" />
            <line x1="9" y1="6" x2="12" y2="6" />
          </svg>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-brass-300/70" />
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-center gap-6 sm:gap-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <div className="font-display text-3xl font-bold text-brass-200 leading-none">{totalBattles}</div>
            <div className="text-xs tracking-wide text-white/70 font-medium mt-1">{t('footer.battles')}</div>
          </motion.div>

          <div className="w-px h-8 bg-white/20" />

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center"
          >
            <div className="font-display text-3xl font-bold text-brass-200 leading-none">{eras}</div>
            <div className="text-xs tracking-wide text-white/70 font-medium mt-1">{t('footer.eras')}</div>
          </motion.div>

          <div className="w-px h-8 bg-white/20" />

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center"
          >
            <div className="font-display text-3xl font-bold text-brass-200 leading-none">{totalFacts}</div>
            <div className="text-xs tracking-wide text-white/70 font-medium mt-1">{t('footer.facts')}</div>
          </motion.div>

          <div className="w-px h-8 bg-white/20" />

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9 }}
            className="text-center"
          >
            <div className="font-display text-3xl font-bold text-brass-200 leading-none">5000+</div>
            <div className="text-xs tracking-wide text-white/70 font-medium mt-1">{t('footer.years')}</div>
          </motion.div>
        </div>

        {/* Explore links */}
        <div className="flex items-center gap-3 opacity-50">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent to-brass-300/70" />
          <svg className="w-3.5 h-3.5 text-brass-300" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="6" cy="6" r="4" />
            <line x1="6" y1="0" x2="6" y2="3" />
            <line x1="6" y1="9" x2="6" y2="12" />
            <line x1="0" y1="6" x2="3" y2="6" />
            <line x1="9" y1="6" x2="12" y2="6" />
          </svg>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent to-brass-300/70" />
        </div>

        {/* Footer Navigation */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="font-display text-base font-semibold tracking-wide text-brass-300 mb-2">{t('footer.explore')}</div>
            <div className="space-y-1">
              <LocaleLink to="/battles" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.battles')}</LocaleLink>
              <LocaleLink to="/collections" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.collections')}</LocaleLink>
              <LocaleLink to="/modes" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.gameModes')}</LocaleLink>
              <LocaleLink to="/guides" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.guides')}</LocaleLink>
            </div>
          </div>
          <div>
            <div className="font-display text-base font-semibold tracking-wide text-brass-300 mb-2">{t('footer.play')}</div>
            <div className="space-y-1">
              <a href="/quizzes" className="block text-sm text-white/80 hover:text-white">{t('nav.quizzes')}</a>
              <LocaleLink to="/modes/map" className="block text-sm text-white/80 hover:text-white">{t('gameModesData.map.label')}</LocaleLink>
              <LocaleLink to="/modes/daily" className="block text-sm text-white/75 hover:text-white transition-colors">{t('footer.dailyChallenge')}</LocaleLink>
              <LocaleLink to="/leaderboard" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.leaderboard')}</LocaleLink>
              <LocaleLink to="/modes/classic" className="block text-sm text-white/75 hover:text-white transition-colors">{t('footer.classic')}</LocaleLink>
              <LocaleLink to="/modes/campaign" className="block text-sm text-white/75 hover:text-white transition-colors">{t('footer.campaign')}</LocaleLink>
            </div>
          </div>
          <div>
            <div className="font-display text-base font-semibold tracking-wide text-brass-300 mb-2">{t('footer.info')}</div>
            <div className="space-y-1">
              <a href="/teachers" className="block text-sm text-white/80 hover:text-white">{t('nav.teachers')}</a>
              <LocaleLink to="/about" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.about')}</LocaleLink>
              <LocaleLink to="/faq" className="block text-sm text-white/75 hover:text-white transition-colors">{t('nav.faq')}</LocaleLink>
              <LocaleLink to="/about#contact" className="block text-sm text-white/75 hover:text-white transition-colors">{t('footer.contact')}</LocaleLink>
              <a href="/privacy-policy.html" className="block text-sm text-white/75 hover:text-white transition-colors">{t('footer.privacy')}</a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
