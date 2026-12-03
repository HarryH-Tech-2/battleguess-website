import { useReducer, useCallback, useEffect } from 'react';
import type { GameState, GameAction, CivilizationId, Difficulty, GameMode, BattleRoundResult, Battle } from '../types';
import { getRandomBattle, getBattlesByCivilization, getBattleById } from '../data/battles/index';
import { battleCoordinates } from '../data/battleCoordinates';
import { distanceKm, mapPoints, MAP_WIN_KM } from '../utils/geo';
import { addMissed, pickRematch, removeMissed } from '../utils/rematch';
import { checkAnswer, checkYearAnswer } from '../utils/stringMatch';
import { calculateScore } from '../utils/scoring';
import { pickRampedBattle } from '../utils/difficultyRamp';
import { useLocalStorage } from './useLocalStorage';

/** Battles in one classic/map/year run, won or lost. */
export const ROUNDS_PER_GAME = 10;

/** Modes whose misses feed the rematch list (map and year modes test other skills). */
const TRACKS_MISSES: GameMode[] = ['classic', 'daily', 'challenge', 'campaign'];

/** The battle pool for a mode: map mode only uses battles with known coordinates. */
function poolFor(mode: GameMode, civ: CivilizationId | 'all', difficulty: Difficulty | 'all'): Battle[] {
  const pool = getBattlesByCivilization(civ, difficulty);
  return mode === 'map' ? pool.filter(b => battleCoordinates[b.id]) : pool;
}

const initialState: GameState = {
  currentBattle: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsUsed: 0,
  totalGuesses: 0,
  correctGuesses: 0,
  gameStatus: 'idle',
  revealedHints: [],
  currentGuess: '',
  imageUrl: null,
  isImageLoading: false,
  selectedCivilization: 'all',
  selectedDifficulty: 'all',
  gameMode: 'classic',
  battleResults: [],
  isRematch: false,
  mapGuess: null,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...state,
        gameStatus: 'loading',
        revealedHints: [],
        hintsUsed: 0,
        currentGuess: '',
        imageUrl: null,
      };
    case 'SET_BATTLE':
      return {
        ...state,
        currentBattle: action.payload,
        gameStatus: 'playing',
        isImageLoading: true,
        imageUrl: null,
        isRematch: action.rematch ?? false,
        mapGuess: null,
      };
    case 'SET_IMAGE':
      return {
        ...state,
        imageUrl: action.payload,
        isImageLoading: false,
      };
    case 'SET_IMAGE_LOADING':
      return {
        ...state,
        isImageLoading: action.payload,
      };
    case 'CORRECT_ANSWER': {
      const newStreak = state.streak + 1;
      const scoreIncrease = state.currentBattle
        ? calculateScore(state.hintsUsed, state.currentBattle.difficulty, state.streak)
        : 0;
      return {
        ...state,
        gameStatus: 'won',
        streak: newStreak,
        bestStreak: Math.max(newStreak, state.bestStreak),
        score: state.score + scoreIncrease,
        correctGuesses: state.correctGuesses + 1,
        totalGuesses: state.totalGuesses + 1,
      };
    }
    case 'MAP_GUESS': {
      const won = action.won;
      const newStreak = won ? state.streak + 1 : 0;
      return {
        ...state,
        gameStatus: won ? 'won' : 'lost',
        mapGuess: action.payload,
        streak: newStreak,
        bestStreak: Math.max(newStreak, state.bestStreak),
        score: state.score + action.payload.points,
        correctGuesses: state.correctGuesses + (won ? 1 : 0),
        totalGuesses: state.totalGuesses + 1,
      };
    }
    case 'WRONG_ANSWER':
      return {
        ...state,
        totalGuesses: state.totalGuesses + 1,
      };
    case 'REVEAL_HINT':
      if (state.revealedHints.includes(action.payload)) {
        return state;
      }
      return {
        ...state,
        revealedHints: [...state.revealedHints, action.payload],
        hintsUsed: state.hintsUsed + 1,
      };
    case 'GIVE_UP':
      return {
        ...state,
        gameStatus: 'lost',
        streak: 0,
        totalGuesses: state.totalGuesses + 1,
      };
    case 'NEXT_BATTLE':
      return {
        ...state,
        gameStatus: 'loading',
        revealedHints: [],
        hintsUsed: 0,
        currentGuess: '',
        imageUrl: null,
      };
    case 'COMPLETE_GAME':
      return {
        ...state,
        gameStatus: 'completed',
      };
    case 'RESET_GAME':
      return {
        ...initialState,
        bestStreak: state.bestStreak,
        selectedCivilization: state.selectedCivilization,
        selectedDifficulty: state.selectedDifficulty,
        gameMode: state.gameMode,
      };
    case 'SET_CIVILIZATION':
      return {
        ...state,
        selectedCivilization: action.payload,
      };
    case 'SET_DIFFICULTY':
      return {
        ...state,
        selectedDifficulty: action.payload,
      };
    case 'SET_MODE':
      return {
        ...initialState,
        bestStreak: state.bestStreak,
        selectedCivilization: state.selectedCivilization,
        selectedDifficulty: state.selectedDifficulty,
        gameMode: action.payload,
      };
    case 'RECORD_BATTLE_RESULT':
      return {
        ...state,
        battleResults: [...state.battleResults, action.payload],
      };
    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [savedStats, setSavedStats] = useLocalStorage('battleguess-stats', {
    bestStreak: 0,
    totalGames: 0,
    totalCorrect: 0,
  });
  const [playedBattles, setPlayedBattles] = useLocalStorage<number[]>('battleguess-played', []);
  const [missedBattles, setMissedBattles] = useLocalStorage<number[]>('battleguess-missed', []);
  const rematchesThisRun = state.battleResults.length > 0
    ? state.battleResults.filter(r => r.rematch).length
    : 0;

  // Sync best streak with localStorage
  useEffect(() => {
    if (state.bestStreak > savedStats.bestStreak) {
      setSavedStats(prev => ({ ...prev, bestStreak: state.bestStreak }));
    }
  }, [state.bestStreak, savedStats.bestStreak, setSavedStats]);

  const startGame = useCallback(() => {
    dispatch({ type: 'START_GAME' });
    setPlayedBattles([]);
    const pool = poolFor(state.gameMode, state.selectedCivilization, state.selectedDifficulty);
    const battle = pickRampedBattle(pool, [], 0, state.selectedDifficulty)
      ?? getRandomBattle([], state.selectedCivilization, state.selectedDifficulty);
    setPlayedBattles([battle.id]);
    dispatch({ type: 'SET_BATTLE', payload: battle });
  }, [setPlayedBattles, state.gameMode, state.selectedCivilization, state.selectedDifficulty]);

  const startBattleById = useCallback((battleId: number) => {
    const battle = getBattleById(battleId);
    if (!battle) return;
    dispatch({ type: 'START_GAME' });
    setPlayedBattles(prev => [...prev, battle.id]);
    dispatch({ type: 'SET_BATTLE', payload: battle });
  }, [setPlayedBattles]);

  const submitGuess = useCallback((guess: string): boolean => {
    if (!state.currentBattle || state.gameStatus !== 'playing') {
      return false;
    }

    let isCorrect = false;

    if (state.gameMode === 'reverse-year') {
      const yearGuess = parseInt(guess, 10);
      if (!isNaN(yearGuess)) {
        isCorrect = checkYearAnswer(yearGuess, state.currentBattle.year);
      }
    } else {
      isCorrect = checkAnswer(guess, state.currentBattle.acceptedAnswers);
    }

    if (isCorrect) {
      dispatch({ type: 'CORRECT_ANSWER' });
      setMissedBattles(prev => removeMissed(prev, state.currentBattle!.id));
      setSavedStats(prev => ({
        ...prev,
        totalGames: prev.totalGames + 1,
        totalCorrect: prev.totalCorrect + 1,
      }));
      return true;
    } else {
      dispatch({ type: 'WRONG_ANSWER' });
      return false;
    }
  }, [state.currentBattle, state.gameStatus, state.gameMode, setSavedStats, setMissedBattles]);

  /** Map mode: drop a pin. Scores by distance and ends the round. */
  const submitMapGuess = useCallback((lat: number, lng: number) => {
    if (!state.currentBattle || state.gameStatus !== 'playing') return;
    const target = battleCoordinates[state.currentBattle.id];
    if (!target) return;
    const km = distanceKm(lat, lng, target.lat, target.lng);
    const won = km <= MAP_WIN_KM;
    dispatch({ type: 'MAP_GUESS', payload: { lat, lng, km, points: mapPoints(km) }, won });
    setSavedStats(prev => ({
      ...prev,
      totalGames: prev.totalGames + 1,
      totalCorrect: prev.totalCorrect + (won ? 1 : 0),
    }));
  }, [state.currentBattle, state.gameStatus, setSavedStats]);

  const revealHint = useCallback((hintIndex: number) => {
    dispatch({ type: 'REVEAL_HINT', payload: hintIndex });
  }, []);

  const giveUp = useCallback(() => {
    dispatch({ type: 'GIVE_UP' });
    if (state.currentBattle && TRACKS_MISSES.includes(state.gameMode)) {
      const id = state.currentBattle.id;
      setMissedBattles(prev => addMissed(prev, id));
    }
    setSavedStats(prev => ({
      ...prev,
      totalGames: prev.totalGames + 1,
    }));
  }, [setSavedStats, setMissedBattles, state.currentBattle, state.gameMode]);

  const nextBattle = useCallback((roundsPerGame: number = ROUNDS_PER_GAME) => {
    // A run is a fixed number of battles, won or lost. It used to end only
    // after 10 correct answers (about 20 battles at a typical hit rate), and
    // few players ever reached the end screen.
    const roundsPlayed = state.battleResults.length;
    if (roundsPlayed >= roundsPerGame) {
      dispatch({ type: 'COMPLETE_GAME' });
      return;
    }
    const pool = poolFor(state.gameMode, state.selectedCivilization, state.selectedDifficulty);
    const rematchId = state.gameMode === 'classic'
      ? pickRematch(missedBattles, playedBattles, new Set(pool.map(b => b.id)), roundsPlayed, rematchesThisRun)
      : undefined;
    const rematch = rematchId !== undefined ? getBattleById(rematchId) : undefined;
    const battle = rematch ?? pickRampedBattle(pool, playedBattles, state.correctGuesses, state.selectedDifficulty);
    if (!battle) {
      dispatch({ type: 'COMPLETE_GAME' });
      return;
    }
    dispatch({ type: 'NEXT_BATTLE' });
    setPlayedBattles(prev => [...prev, battle.id]);
    dispatch({ type: 'SET_BATTLE', payload: battle, rematch: Boolean(rematch) });
  }, [playedBattles, setPlayedBattles, missedBattles, rematchesThisRun, state.gameMode, state.battleResults.length, state.selectedCivilization, state.selectedDifficulty, state.correctGuesses]);

  // Battle-option changes (civilization, difficulty) carry the player's
  // correct-answer progress forward — the run only ends after 10 correct.
  const selectCivilization = useCallback((civ: CivilizationId | 'all') => {
    dispatch({ type: 'SET_CIVILIZATION', payload: civ });
  }, []);

  const selectDifficulty = useCallback((difficulty: Difficulty | 'all') => {
    dispatch({ type: 'SET_DIFFICULTY', payload: difficulty });
  }, []);

  const setMode = useCallback((mode: GameMode) => {
    dispatch({ type: 'SET_MODE', payload: mode });
    setPlayedBattles([]);
  }, [setPlayedBattles]);

  const setImage = useCallback((url: string) => {
    dispatch({ type: 'SET_IMAGE', payload: url });
  }, []);

  const setImageLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_IMAGE_LOADING', payload: loading });
  }, []);

  const recordBattleResult = useCallback((result: BattleRoundResult) => {
    dispatch({ type: 'RECORD_BATTLE_RESULT', payload: result });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
    setPlayedBattles([]);
  }, [setPlayedBattles]);

  return {
    state: {
      ...state,
      bestStreak: Math.max(state.bestStreak, savedStats.bestStreak),
    },
    savedStats,
    totalBattlesInPool: ROUNDS_PER_GAME,
    battlesPlayed: playedBattles.length,
    playedBattleIds: playedBattles,
    actions: {
      startGame,
      startBattleById,
      submitGuess,
      submitMapGuess,
      revealHint,
      giveUp,
      nextBattle,
      selectCivilization,
      selectDifficulty,
      setMode,
      setImage,
      setImageLoading,
      recordBattleResult,
      resetGame,
    },
  };
}
