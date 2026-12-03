export type CivilizationId =
  | 'ancient-egypt-mesopotamia'
  | 'ancient-greece-rome'
  | 'medieval-europe'
  | 'ottoman-islamic'
  | 'east-asia'
  | 'colonial-napoleonic'
  | 'american-wars'
  | 'world-wars'
  | 'south-america';

export interface Civilization {
  id: CivilizationId;
  name: string;
  description: string;
  icon: string;
  timeSpan: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface BattleRoundResult {
  battleId: number;
  correct: boolean;
  hintsUsed: number;
  difficulty: Difficulty;
  /** This round replayed a battle the player had missed before. */
  rematch?: boolean;
}

export type GameMode = 'classic' | 'reverse-year' | 'campaign' | 'daily' | 'challenge' | 'map';

/** The player's pin in map mode and how far it landed from the battle. */
export interface MapGuess {
  lat: number;
  lng: number;
  km: number;
  points: number;
}

export interface Battle {
  id: number;
  name: string;
  civilization: CivilizationId;
  acceptedAnswers: string[];
  prompt: string;
  hints: string[];
  difficulty: Difficulty;
  year: number;
  location: string;
  description: string;
}

export interface GameState {
  currentBattle: Battle | null;
  score: number;
  streak: number;
  bestStreak: number;
  hintsUsed: number;
  totalGuesses: number;
  correctGuesses: number;
  gameStatus: 'idle' | 'playing' | 'won' | 'lost' | 'loading' | 'completed';
  revealedHints: number[];
  currentGuess: string;
  imageUrl: string | null;
  isImageLoading: boolean;
  selectedCivilization: CivilizationId | 'all';
  selectedDifficulty: Difficulty | 'all';
  gameMode: GameMode;
  battleResults: BattleRoundResult[];
  /** True when the current battle is one the player missed before. */
  isRematch: boolean;
  /** Map mode: the last pin dropped, filled in when the round ends. */
  mapGuess: MapGuess | null;
}

export interface GameStats {
  totalGames: number;
  totalCorrect: number;
  bestStreak: number;
  averageHints: number;
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SET_BATTLE'; payload: Battle; rematch?: boolean }
  | { type: 'MAP_GUESS'; payload: MapGuess; won: boolean }
  | { type: 'SET_IMAGE'; payload: string }
  | { type: 'SET_IMAGE_LOADING'; payload: boolean }
  | { type: 'SUBMIT_GUESS'; payload: string }
  | { type: 'CORRECT_ANSWER' }
  | { type: 'WRONG_ANSWER' }
  | { type: 'REVEAL_HINT'; payload: number }
  | { type: 'NEXT_BATTLE' }
  | { type: 'RESET_GAME' }
  | { type: 'GIVE_UP' }
  | { type: 'SET_CIVILIZATION'; payload: CivilizationId | 'all' }
  | { type: 'SET_DIFFICULTY'; payload: Difficulty | 'all' }
  | { type: 'SET_MODE'; payload: GameMode }
  | { type: 'COMPLETE_GAME' }
  | { type: 'RECORD_BATTLE_RESULT'; payload: BattleRoundResult };
