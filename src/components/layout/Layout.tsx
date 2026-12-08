import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FeedbackWidget } from './FeedbackWidget';
import { BattleBackdrop, BattleBackdropSpacer } from './BattleBackdrop';


interface LayoutProps {
  children: ReactNode;
  dailyStreak?: number;
  onOpenStats?: () => void;
  onOpenAchievements?: () => void;
  achievementCount?: { unlocked: number; total: number };
  onLogoClick?: () => void;
  /** A round is being played: the banner goes dim and still. */
  quiet?: boolean;
}

export function Layout({ children, dailyStreak, onOpenStats, onOpenAchievements, achievementCount, onLogoClick, quiet = false }: LayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="fixed inset-0 bg-field" />
      <BattleBackdrop variant="game" quiet={quiet} />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar dailyStreak={dailyStreak} onOpenStats={onOpenStats} onOpenAchievements={onOpenAchievements} achievementCount={achievementCount} onLogoClick={onLogoClick} />
        <BattleBackdropSpacer variant="game" />

        <main className="flex-1 container mx-auto px-3 sm:px-4 lg:px-8 max-w-3xl lg:max-w-4xl xl:max-w-5xl pt-1 pb-4 sm:pt-2 sm:pb-6">
          {children}
        </main>

        <footer className="relative mt-auto overflow-hidden bg-field-dark">
          <div className="relative">
            <Footer />
          </div>
        </footer>
      </div>

      {/* Floating feedback button + modal, portaled to body */}
      <FeedbackWidget />
    </div>
    </MotionConfig>
  );
}
