declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function event(name: string, params?: Record<string, string | number | boolean>) {
  window.gtag?.('event', name, params);
}

export const analytics = {
  quizStart(quiz: string, placement: 'guide' | 'quiz') {
    event('game_start', { game_mode: 'themed', quiz, placement });
  },
  quizComplete(quiz: string, correct: number, total: number) {
    event('game_completed', { game_mode: 'themed', quiz, correct_guesses: correct, rounds: total });
  },
  gameStart(mode: string, difficulty: string, civilization: string) {
    event('game_start', { game_mode: mode, difficulty, civilization });
  },
  battleWon(mode: string, difficulty: string, hintsUsed: number, streak: number) {
    event('battle_won', { game_mode: mode, difficulty, hints_used: hintsUsed, streak });
  },
  battleLost(mode: string, difficulty: string, hintsUsed: number) {
    event('battle_lost', { game_mode: mode, difficulty, hints_used: hintsUsed });
  },
  gameCompleted(mode: string, score: number, correctGuesses: number) {
    event('game_completed', { game_mode: mode, score, correct_guesses: correctGuesses });
  },
  challengeCreated() {
    event('challenge_created');
  },
  challengeAccepted() {
    event('challenge_accepted');
  },
  achievementUnlocked(achievementId: string) {
    event('achievement_unlocked', { achievement_id: achievementId });
  },
  // GA4 recommended auth events — `method` shows up as a standard dimension.
  // `placement` is the button that opened the modal (see signUpPromptClick).
  signUp(method: 'email' | 'google', placement: string) {
    event('sign_up', { method, placement });
  },
  login(method: 'email' | 'google') {
    event('login', { method });
  },
  // Daily challenge retention loop.
  dailyCompleted(correct: number, streak: number, beatPercent: number | null) {
    event('daily_completed', { correct, streak, beat_percent: beatPercent ?? -1 });
  },
  // A prompt elsewhere in the site that sends the player to today's daily.
  dailyCtaClick(placement: string) {
    event('daily_cta_click', { placement });
  },
  dailyShare(method: 'native' | 'copy' | 'image') {
    event('daily_share', { method });
  },
  // Where a sign-up prompt was shown / clicked, so we can see which placement converts.
  signUpPromptShown(placement: string) {
    event('sign_up_prompt_shown', { placement });
  },
  signUpPromptClick(placement: string) {
    event('sign_up_prompt_click', { placement });
  },
  // A /s/ challenge link handed out from an end screen.
  challengeLinkShared(source: string, method: 'native' | 'copy') {
    event('challenge_link_shared', { placement: source, method });
  },
  // Someone arrived through a shared /s/ link.
  sharedLinkOpened(kind: string) {
    event('shared_link_opened', { game_mode: kind });
  },
  dailyReminderAdded() {
    event('daily_reminder_added');
  },
};
