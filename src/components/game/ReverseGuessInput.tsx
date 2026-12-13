import { useState } from 'react';
import type { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { GameMode } from '../../types';
import { PreviousGuesses } from './PreviousGuesses';
import { addGuess, yearDirectionHint } from '../../utils/guessHistory';

interface ReverseGuessInputProps {
  mode: GameMode;
  onSubmit: (guess: string) => boolean;
  disabled?: boolean;
  onGiveUp: () => void;
  actualYear?: number;
}

export function ReverseGuessInput({ mode, onSubmit, disabled, onGiveUp, actualYear }: ReverseGuessInputProps) {
  const [guess, setGuess] = useState('');
  const [shake, setShake] = useState(false);
  // Wrong guesses for this battle. The component is keyed by battle, so the
  // list starts empty on the next one.
  const [wrongGuesses, setWrongGuesses] = useState<string[]>([]);
  const attempts = wrongGuesses.length;

  const isYear = mode === 'reverse-year';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || disabled) return;

    const isCorrect = onSubmit(guess);
    if (!isCorrect) {
      setShake(true);
      setWrongGuesses(prev => addGuess(prev, guess));
      setTimeout(() => setShake(false), 500);
    }
    setGuess('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <motion.div
          animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <Input
            type={isYear ? 'number' : 'text'}
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder={isYear ? 'Enter year (e.g. 1815)...' : 'Enter location...'}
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
              className="pt-1.5 text-sm text-red-500"
            >
              Not quite!
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <PreviousGuesses
        guesses={wrongGuesses}
        hintFor={isYear && actualYear !== undefined ? g => yearDirectionHint(parseInt(g, 10), actualYear) : undefined}
      />

      {isYear && (
        <p className="text-xs text-gray-400 text-center">
          Within 10 years counts as correct
        </p>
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
