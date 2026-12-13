import { useTranslation } from 'react-i18next';

interface PreviousGuessesProps {
  /** Wrong guesses for the current battle, newest first. */
  guesses: string[];
  hintFor?: (guess: string) => string | null;
}

export function PreviousGuesses({ guesses, hintFor }: PreviousGuessesProps) {
  const { t } = useTranslation();
  if (guesses.length === 0) return null;

  return (
    <div className="text-left">
      <p id="previous-guesses" className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
        {t('game.previousGuesses')}
      </p>
      <ul aria-labelledby="previous-guesses" className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
        {guesses.map(guess => {
          const hint = hintFor?.(guess);
          return (
            <li key={guess.toLowerCase()} className="max-w-full break-words rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-sm text-red-800">
              {guess}
              {hint && <span className="ml-2 font-medium text-primary-700">{hint}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
