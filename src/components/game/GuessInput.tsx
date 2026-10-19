import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface GuessInputProps {
  onSubmit: (guess: string) => boolean;
  disabled?: boolean;
  onGiveUp: () => void;
  // Hints live behind the mascot, which few players find. After a wrong guess
  // the input offers the next one directly.
  hints?: string[];
  revealedHints?: number[];
  onRevealHint?: (index: number) => void;
}

export function GuessInput({ onSubmit, disabled, onGiveUp, hints = [], revealedHints = [], onRevealHint }: GuessInputProps) {
  const [guess, setGuess] = useState('');
  const [shake, setShake] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const nextHintIndex = revealedHints.length;
  const canOfferHint = !!onRevealHint && attempts > 0 && nextHintIndex < hints.length && !disabled;
  const latestHint = revealedHints.length > 0 ? hints[revealedHints[revealedHints.length - 1]] : undefined;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || disabled) return;

    const isCorrect = onSubmit(guess);
    if (!isCorrect) {
      setShake(true);
      setAttempts(prev => prev + 1);
      setTimeout(() => setShake(false), 500);
    }
    setGuess('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <motion.div
          animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <Input
            type="text"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Enter battle name..."
            disabled={disabled}
            error={shake}
            autoComplete="off"
          />
        </motion.div>
        <AnimatePresence>
          {attempts > 0 && !disabled && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-500"
            >
              Not quite! Try again or use a hint.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {(canOfferHint || latestHint) && (
        <div className="pt-4 space-y-2 text-center">
          {latestHint && (
            <p className="text-sm text-slate-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <span className="font-semibold">Clue {revealedHints.length}:</span> {latestHint}
            </p>
          )}
          {canOfferHint && (
            <button
              type="button"
              onClick={() => onRevealHint?.(nextHintIndex)}
              className="text-sm font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {latestHint ? 'Need another clue?' : 'Want a clue?'} ({hints.length - nextHintIndex} left)
            </button>
          )}
        </div>
      )}

      <div className="flex gap-3 pt-2 justify-center">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="px-8"
          disabled={disabled || !guess.trim()}
        >
          Submit Guess
        </Button>
        <Button
          type="button"
          variant="danger"
          size="lg"
          className="px-8"
          onClick={onGiveUp}
          disabled={disabled}
        >
          Give Up
        </Button>
      </div>
    </form>
  );
}
