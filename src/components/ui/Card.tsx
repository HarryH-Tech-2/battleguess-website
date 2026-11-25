import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

interface CardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'glass';
  glow?: boolean;
}

export function Card({ children, variant = 'default', glow = false, className = '', ...props }: CardProps) {
  const variants = {
    default: 'bg-sheet rounded-xl shadow-sheet border border-primary-900/10 p-4 sm:p-6',
    elevated: 'bg-sheet rounded-xl shadow-lift border border-primary-900/10 p-4 sm:p-6 md:p-8',
    glass: 'bg-sheet/80 backdrop-blur-lg rounded-xl shadow-sheet border border-primary-900/10 p-4 sm:p-6',
  };

  return (
    <div className="relative">
      {/* Active round: brass frame around the board */}
      {glow && (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-[5px] rounded-[16px] border-2 border-brass-400/70 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
      )}

      <motion.div
        className={`relative ${variants[variant]} ${className}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        {...props}
      >
        {children}
      </motion.div>
    </div>
  );
}
