import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Confetti } from '../effects/Confetti';
import { DefeatAnimation } from '../effects/DefeatAnimation';
import { ShareButton } from './ShareButton';
import { battleFacts } from '../../data/battleFacts';
import { getLocalizedBattleContent } from '../../i18n/battleContent';
import { formatKm } from '../../utils/geo';
import type { Battle, BattleRoundResult } from '../../types';

interface ResultFeedbackProps {
  isWin: boolean;
  battle: Battle;
  score: number;
  hintsUsed: number;
  streak: number;
  onNextBattle: () => void;
  totalScore?: number;
  correctGuesses?: number;
  totalGuesses?: number;
  bestStreak?: number;
  battleResults?: BattleRoundResult[];
  /** This round replayed a battle the player missed before. */
  isRematch?: boolean;
  /** Map mode: how far the pin landed from the battle. */
  mapKm?: number;
  /** Misses in this mode are saved for a rematch later. */
  rematchOnMiss?: boolean;
}

export function ResultFeedback({
  isWin,
  battle,
  score,
  hintsUsed,
  streak,
  onNextBattle: _onNextBattle, // eslint-disable-line @typescript-eslint/no-unused-vars
  totalScore = 0,
  correctGuesses = 0,
  totalGuesses = 0,
  bestStreak = 0,
  battleResults = [],
  isRematch = false,
  mapKm,
  rematchOnMiss = false,
}: ResultFeedbackProps) {
  const isMap = mapKm !== undefined;
  const yearLabel = battle.year < 0 ? `${Math.abs(battle.year)} BCE` : String(battle.year);
  const { t, i18n } = useTranslation();
  const localized = getLocalizedBattleContent(battle.id, i18n.language);
  const description = localized.description ?? battle.description;
  const fact = localized.fact ?? battleFacts[battle.id];
  const difficultyLabel = t(`result.difficulty.${battle.difficulty}`, { defaultValue: battle.difficulty });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center space-y-4"
    >
      {/* Result Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
          isWin ? 'bg-green-100' : 'bg-red-100'
        }`}
      >
        {isWin ? (
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
      </motion.div>

      {/* Result Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className={`text-2xl sm:text-3xl font-bold ${isWin ? 'text-green-600' : 'text-red-600'}`}>
          {isMap
            ? (mapKm! <= 100 ? 'Bullseye!' : isWin ? 'Close enough!' : `${formatKm(mapKm!)} off`)
            : isWin ? t('result.correct') : t('result.notThisTime')}
        </h2>
        <p className="text-lg sm:text-xl text-gray-700 mt-2">
          {isMap ? (
            <>The <span className="font-bold text-primary-700">{battle.name}</span> was fought in {battle.location}</>
          ) : (
            <>{t('result.itWasThe')} <span className="font-bold text-primary-700">{battle.name}</span></>
          )}
        </p>
      </motion.div>

      {/* Rematch outcome / remember-it card */}
      {isRematch && isWin && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, type: 'spring' }}
          className="rounded-xl bg-gradient-to-r from-amber-100 to-yellow-50 border border-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-900"
        >
          🔁 Rematch won! You missed this one before. Not any more.
        </motion.div>
      )}
      {!isWin && rematchOnMiss && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-xl border-2 border-dashed border-primary-300 bg-white px-4 py-3 text-left"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-primary-600">📌 Remember it</p>
          <p className="mt-1 text-sm text-gray-800">
            <span className="font-semibold">{battle.name}</span> · {yearLabel} · {battle.location}
          </p>
          {battle.hints[0] && (
            <p className="mt-1 text-sm text-gray-600">The giveaway: {battle.hints[0]}</p>
          )}
          <p className="mt-2 text-xs text-gray-500">
            {isRematch ? 'Still tricky. It will come back for another rematch.' : 'It will come back later for a rematch, so lock it in.'}
          </p>
        </motion.div>
      )}

      {/* Battle Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-primary-50 rounded-xl p-3 sm:p-4 text-left"
      >
        <p className="text-sm sm:text-base text-primary-800">{description}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="px-2 py-1 bg-primary-200 text-primary-800 rounded text-sm">
            {yearLabel}
          </span>
          <span className="px-2 py-1 bg-primary-200 text-primary-800 rounded text-sm">
            {battle.location}
          </span>
          <span className={`px-2 py-1 rounded text-sm ${
            battle.difficulty === 'easy' ? 'bg-green-200 text-green-800' :
            battle.difficulty === 'medium' ? 'bg-yellow-200 text-yellow-800' :
            'bg-red-200 text-red-800'
          }`}>
            {difficultyLabel}
          </span>
        </div>
      </motion.div>

      {/* Did You Know? */}
      {fact && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 sm:p-4 text-left"
        >
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5">💡</span>
            <div>
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">{t('result.didYouKnow')}</p>
              <p className="text-sm text-emerald-900">{fact}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      {isWin && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid gap-2 sm:gap-4 grid-cols-3"
        >
          <div className="bg-white rounded-xl p-2 sm:p-3 shadow-md border border-primary-100">
            <p className="text-xl sm:text-2xl font-bold text-primary-600">+{score}</p>
            <p className="text-xs text-gray-500">{t('result.points')}</p>
          </div>
          <div className="bg-white rounded-xl p-2 sm:p-3 shadow-md border border-primary-100">
            <p className="text-xl sm:text-2xl font-bold text-primary-600">{hintsUsed}</p>
            <p className="text-xs text-gray-500">{t('result.hintsUsed')}</p>
          </div>
          <div className="bg-white rounded-xl p-2 sm:p-3 shadow-md border border-primary-100">
            <p className="text-xl sm:text-2xl font-bold text-primary-600">{streak}</p>
            <p className="text-xs text-gray-500">{t('result.streak')}</p>
          </div>
        </motion.div>
      )}

      {/* Animations */}
      {isWin ? <Confetti /> : <DefeatAnimation />}

      {/* Share button */}
      {isWin && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <ShareButton
            data={{
              score: totalScore,
              accuracy: totalGuesses > 0 ? Math.round((correctGuesses / totalGuesses) * 100) : 0,
              streak: bestStreak,
              rank: streak >= 10 ? 'Unstoppable' : streak >= 5 ? 'On Fire' : streak >= 3 ? 'Hot Streak' : 'Commander',
              battlesWon: correctGuesses,
              totalBattles: totalGuesses,
              battleResults,
            }}
          />
        </motion.div>
      )}
    </motion.div>
  );
}
