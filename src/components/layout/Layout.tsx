import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FeedbackWidget } from './FeedbackWidget';


interface LayoutProps {
  children: ReactNode;
  dailyStreak?: number;
  onOpenStats?: () => void;
  onOpenAchievements?: () => void;
  achievementCount?: { unlocked: number; total: number };
  onLogoClick?: () => void;
}

export function Layout({ children, dailyStreak, onOpenStats, onOpenAchievements, achievementCount, onLogoClick }: LayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Survey-map field */}
      <div className="fixed inset-0 bg-field" />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar dailyStreak={dailyStreak} onOpenStats={onOpenStats} onOpenAchievements={onOpenAchievements} achievementCount={achievementCount} onLogoClick={onLogoClick} />

        <main className="flex-1 container mx-auto px-3 sm:px-4 lg:px-8 max-w-3xl lg:max-w-4xl xl:max-w-5xl py-4 sm:py-6">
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
