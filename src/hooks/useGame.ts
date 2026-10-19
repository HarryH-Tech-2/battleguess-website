import { useReducer, useCallback, useEffect } from 'react';
import type { GameState, GameAction, CivilizationId, Difficulty, GameMode, BattleRoundResult } from '../types';
import { getRandomBattle, getBattlesByCivilization, getBattleById } from '../data/battles/index';
import { checkAnswer, checkYearAnswer } from '../utils/stringMatch';
import { calculateScore } from '../utils/scoring';
import { pickRampedBattle } from '../utils/difficultyRamp';
import { useLocalStorage } from './useLocalStorage';

const ROUNDS_PER_GAME = 10;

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

  // Sync best streak with localStorage
  useEffect(() => {
    if (state.bestStreak > savedStats.bestStreak) {
      setSavedStats(prev => ({ ...prev, bestStreak: state.bestStreak }));
    }
  }, [state.bestStreak, savedStats.bestStreak, setSavedStats]);

  const startGame = useCallback(() => {
    dispatch({ type: 'START_GAME' });
    setPlayedBattles([]);
    const pool = getBattlesByCivilization(state.selectedCivilization, state.selectedDifficulty);
    const battle = pickRampedBattle(pool, [], 0, state.selectedDifficulty)
      ?? getRandomBattle([], state.selectedCivilization, state.selectedDifficulty);
    setPlayedBattles([battle.id]);
    dispatch({ type: 'SET_BATTLE', payload: battle });
  }, [setPlayedBattles, state.selectedCivilization, state.selectedDifficulty]);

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
  }, [state.currentBattle, state.gameStatus, state.gameMode, setSavedStats]);

  const revealHint = useCallback((hintIndex: number) => {
    dispatch({ type: 'REVEAL_HINT', payload: hintIndex });
  }, []);

  const giveUp = useCallback(() => {
    dispatch({ type: 'GIVE_UP' });
    setSavedStats(prev => ({
      ...prev,
      totalGames: prev.totalGames + 1,
    }));
  }, [setSavedStats]);

  const nextBattle = useCallback(() => {
    // Game completes only after the player has answered 10 battles correctly,
    // regardless of how many they attempted or whether they changed civ/difficulty
    // mid-run.
    if (state.correctGuesses >= ROUNDS_PER_GAME) {
      dispatch({ type: 'COMPLETE_GAME' });
      return;
    }
    const pool = getBattlesByCivilization(state.selectedCivilization, state.selectedDifficulty);
    const battle = pickRampedBattle(pool, playedBattles, state.correctGuesses, state.selectedDifficulty);
    if (!battle) {
      dispatch({ type: 'COMPLETE_GAME' });
      return;
    }
    dispatch({ type: 'NEXT_BATTLE' });
    setPlayedBattles(prev => [...prev, battle.id]);
    dispatch({ type: 'SET_BATTLE', payload: battle });
  }, [playedBattles, setPlayedBattles, state.selectedCivilization, state.selectedDifficulty, state.correctGuesses]);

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
