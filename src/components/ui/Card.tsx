import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

interface CardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'glass';
  /** Active round: the board lifts and its corner marks light up. */
  glow?: boolean;
}

/** Map-sheet registration marks in the four corners of the elevated card. */
function CornerMarks({ active }: { active: boolean }) {
  const base = `absolute w-4 h-4 sm:w-5 sm:h-5 pointer-events-none transition-colors duration-500 ${
    active ? 'border-brass-500' : 'border-primary-700/35'
  }`;
  return (
    <>
      <span aria-hidden="true" className={`${base} top-4 left-3 border-t-2 border-l-2 rounded-tl-md`} />
      <span aria-hidden="true" className={`${base} top-4 right-3 border-t-2 border-r-2 rounded-tr-md`} />
      <span aria-hidden="true" className={`${base} bottom-3 left-3 border-b-2 border-l-2 rounded-bl-md`} />
      <span aria-hidden="true" className={`${base} bottom-3 right-3 border-b-2 border-r-2 rounded-br-md`} />
    </>
  );
}

export function Card({ children, variant = 'default', glow = false, className = '', ...props }: CardProps) {
  const variants = {
    default: 'bg-sheet rounded-xl shadow-sheet ring-1 ring-primary-900/5 p-4 sm:p-6',
    elevated: 'card-board rounded-2xl p-5 sm:p-7 md:p-9',
    glass: 'bg-sheet/80 backdrop-blur-lg rounded-xl shadow-sheet ring-1 ring-primary-900/5 p-4 sm:p-6',
  };

  return (
    <motion.div
      className={`relative ${variants[variant]} ${variant === 'elevated' && glow ? 'card-board-active' : ''} ${className}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      {...props}
    >
      {variant === 'elevated' && (
        <>
          {/* Olive-to-brass strip along the top edge */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-primary-700 via-brass-400 to-primary-700 pointer-events-none"
          />
          <CornerMarks active={glow} />
        </>
      )}
      <div className="relative">{children}</div>
    </motion.div>
  );
}
