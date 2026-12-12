import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from './components/layout/Layout';
import { SEOHead } from './components/layout/SEOHead';
import { Card } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { BattleImage } from './components/game/BattleImage';
import { GuessInput } from './components/game/GuessInput';
import { ResultFeedback } from './components/game/ResultFeedback';
import { ScoreDisplay } from './components/game/ScoreDisplay';
import { MusicTrackSelector } from './components/game/MusicTrackSelector';
import { CivilizationSelector } from './components/game/CivilizationSelector';
import { DifficultySelector } from './components/game/DifficultySelector';
import { ModeSelector } from './components/game/ModeSelector';
import { ExploreSection } from './components/home/ExploreSection';
import { DailyCard } from './components/home/DailyCard';
import { SaveProgressCTA } from './components/auth/SaveProgressCTA';
import { useAuth } from './contexts/AuthContext';

// Lazy-load components that only appear in specific game modes or after
// a user action — these shouldn't bloat the initial bundle for the default
// classic-mode home view.
const StatsPanel = lazy(() => import('./components/stats/StatsPanel').then(m => ({ default: m.StatsPanel })));
const AchievementsList = lazy(() => import('./components/achievements/AchievementsList').then(m => ({ default: m.AchievementsList })));
const AchievementPopup = lazy(() => import('./components/achievements/AchievementPopup').then(m => ({ default: m.AchievementPopup })));
const ReverseGuessInput = lazy(() => import('./components/game/ReverseGuessInput').then(m => ({ default: m.ReverseGuessInput })));
const ReversePrompt = lazy(() => import('./components/game/ReversePrompt').then(m => ({ default: m.ReversePrompt })));
const GeneralMascot = lazy(() => import('./components/game/GeneralMascot').then(m => ({ default: m.GeneralMascot })));
const CampaignSelector = lazy(() => import('./components/game/CampaignSelector').then(m => ({ default: m.CampaignSelector })));
const CampaignNarrative = lazy(() => import('./components/game/CampaignNarrative').then(m => ({ default: m.CampaignNarrative })));
const CampaignComplete = lazy(() => import('./components/game/CampaignComplete').then(m => ({ default: m.CampaignComplete })));
const GameComplete = lazy(() => import('./components/game/GameComplete').then(m => ({ default: m.GameComplete })));
const DailyChallengeIntro = lazy(() => import('./components/game/DailyChallenge').then(m => ({ default: m.DailyChallengeIntro })));
const DailyProgress = lazy(() => import('./components/game/DailyChallenge').then(m => ({ default: m.DailyProgress })));
const DailyResult = lazy(() => import('./components/game/DailyChallenge').then(m => ({ default: m.DailyResult })));
const ChallengeInvite = lazy(() => import('./components/game/ChallengeView').then(m => ({ default: m.ChallengeInvite })));
const ChallengeProgress = lazy(() => import('./components/game/ChallengeView').then(m => ({ default: m.ChallengeProgress })));
const ChallengeResult = lazy(() => import('./components/game/ChallengeView').then(m => ({ default: m.ChallengeResult })));
const ChallengeShare = lazy(() => import('./components/game/ChallengeView').then(m => ({ default: m.ChallengeShare })));
const MapGuessBoard = lazy(() => import('./components/game/MapGuessBoard').then(m => ({ default: m.MapGuessBoard })));
import { useGame, ROUNDS_PER_GAME } from './hooks/useGame';
import { battleCoordinates } from './data/battleCoordinates';
import { marksFromResults, playableShareUrl, sharerName } from './utils/shareLink';
import { useImageGeneration } from './hooks/useImageGeneration';
import { getBattleById, getBattlesByCivilization } from './data/battles/index';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useStats } from './hooks/useStats';
import { useDailyStreak } from './hooks/useDailyStreak';
import { useCampaignGame } from './hooks/useCampaignGame';
import { useAchievements } from './hooks/useAchievements';
import { useDailyChallenge } from './hooks/useDailyChallenge';
import { useChallengeMode } from './hooks/useChallengeMode';
import { getDailyBattleIds, getDailyDateKey } from './services/firebase';
import {
  fetchDailyCommunity,
  fetchServerStreak,
  migrateLocalStats,
  serverStreakToLocal,
  submitDailyResult,
} from './services/dailyApi';
import { DAILY_BATTLE_COUNT, advanceStreak, getDailyNumber } from './utils/daily';
import { calculateScore } from './utils/scoring';
import { analytics } from './utils/analytics';
import type { GameMode } from './types';
import { CREATOR_ID, ORGANIZATION_ID, SITE_LAUNCH_DATE } from './utils/schema';
import './index.css';

function App() {
  const { t, i18n } = useTranslation();
  const homeUrl = i18n.language === 'en' ? 'https://battleguess.app/' : 'https://battleguess.app/' + i18n.language;
  const { state, actions, totalBattlesInPool, playedBattleIds } = useGame();
  const { getImageForBattle } = useImageGeneration();
  const { isMuted, toggleMute, currentTrackId, changeTrack, tracks } = useBackgroundMusic('/drum-tune.mp3');
  const { play: playSound } = useSoundEffects(isMuted);
  const { recordResult, total, accuracy, avgHints, byCivilization, byDifficulty } = useStats();
  const { currentStreak: dailyStreak, raw: streakRaw, recordDailyCompletion, mergeServerStreak } = useDailyStreak();
  const campaign = useCampaignGame();
  const achievementsSystem = useAchievements();
  const daily = useDailyChallenge();
  const challenge = useChallengeMode();
  const [showStatsPanel, setShowStatsPanel] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const prevGameStatus = useRef(state.gameStatus);
  const prevRevealedHints = useRef(state.revealedHints.length);
  const { isAuthenticated, token, user } = useAuth();
  const playerName = sharerName(user?.name);
  const [communityLoading, setCommunityLoading] = useState(false);
  // Which day's daily result has already been sent to the server this session.
  const submittedDayRef = useRef<string | null>(null);
  const lastSyncedToken = useRef<string | null>(null);
  const initialToken = useRef(token);

  const isReverseMode = state.gameMode === 'reverse-year';
  const isMapMode = state.gameMode === 'map';
  /** Battles in a challenge the player creates. */
  const CHALLENGE_ROUNDS = 5;

  // Auto-select mode from URL query param (for "Play Now" links from content pages)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const validModes = ['classic', 'reverse-year', 'campaign', 'daily', 'challenge', 'map'];
    if (modeParam && validModes.includes(modeParam)) {
      actions.setMode(modeParam as GameMode);
      const url = new URL(window.location.href);
      url.searchParams.delete('mode');
      const battleId = Number(params.get('battle'));
      if (modeParam === 'map' && getBattleById(battleId) && battleCoordinates[battleId]) {
        actions.startBattleById(battleId);
        analytics.gameStart('map', 'mixed', 'all');
        url.searchParams.delete('battle');
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load image when a new battle starts
  useEffect(() => {
    if (state.currentBattle && state.gameStatus === 'playing' && !state.imageUrl) {
      const imageUrl = getImageForBattle(state.currentBattle.id);
      // Preload the image before showing it. Always clear the loading state on
      // completion (success OR error) so we never get stuck on the spinner.
      const img = new Image();
      let cancelled = false;
      img.onload = () => {
        if (!cancelled) actions.setImage(imageUrl);
      };
      img.onerror = () => {
        // Show the image anyway — the <img> in BattleImage will render the
        // browser's broken-image icon rather than spin forever.
        if (!cancelled) actions.setImage(imageUrl);
      };
      img.src = imageUrl;
      return () => {
        cancelled = true;
      };
    }
  }, [state.currentBattle, state.gameStatus, state.imageUrl, actions, getImageForBattle]);

  // Prefetch upcoming battle images when a round ends (won/lost/playing)
  const prefetchedRef = useRef(new Set<number>());
  useEffect(() => {
    if (state.gameStatus !== 'won' && state.gameStatus !== 'lost' && state.gameStatus !== 'playing') return;
    const pool = getBattlesByCivilization(state.selectedCivilization, state.selectedDifficulty);
    const remaining = pool.filter(b => !playedBattleIds.includes(b.id));
    remaining.slice(0, 5).forEach(b => {
      if (prefetchedRef.current.has(b.id)) return;
      prefetchedRef.current.add(b.id);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'image';
      link.href = getImageForBattle(b.id);
      document.head.appendChild(link);
    });
  }, [state.gameStatus, state.selectedCivilization, state.selectedDifficulty, playedBattleIds, getImageForBattle]);

  // Track battle IDs when creating a challenge
  useEffect(() => {
    if (challenge.state.phase === 'creating' && state.currentBattle && state.gameStatus === 'playing') {
      challenge.recordBattlePlayed(state.currentBattle.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentBattle?.id, state.gameStatus]);

  // When civilization or difficulty changes mid-game, load a new battle from
  // the new pool.
  const prevCivilization = useRef(state.selectedCivilization);
  const prevDifficulty = useRef(state.selectedDifficulty);
  useEffect(() => {
    const isSpecialMode = state.gameMode === 'campaign' || state.gameMode === 'daily' || state.gameMode === 'challenge';
    const filterChanged =
      prevCivilization.current !== state.selectedCivilization ||
      prevDifficulty.current !== state.selectedDifficulty;
    if (filterChanged && state.gameStatus === 'playing' && !isSpecialMode) {
      actions.startGame();
    }
    prevCivilization.current = state.selectedCivilization;
    prevDifficulty.current = state.selectedDifficulty;
  }, [state.selectedCivilization, state.selectedDifficulty, state.gameStatus, state.gameMode, actions]);

  // Sound effects & stats recording based on game status changes
  useEffect(() => {
    const prev = prevGameStatus.current;
    const curr = state.gameStatus;
    prevGameStatus.current = curr;

    if (prev === 'playing' && curr === 'won') {
      if (state.streak >= 3) {
        playSound('streak');
      } else {
        playSound('correct');
      }
      // Record stats
      if (state.currentBattle) {
        analytics.battleWon(state.gameMode, state.currentBattle.difficulty, state.hintsUsed, state.streak);
        recordResult({
          battleId: state.currentBattle.id,
          civilization: state.currentBattle.civilization,
          difficulty: state.currentBattle.difficulty,
          correct: true,
          hintsUsed: state.hintsUsed,
          timestamp: Date.now(),
        });
        achievementsSystem.recordGameResult({
          correct: true,
          hintsUsed: state.hintsUsed,
          difficulty: state.currentBattle.difficulty,
          civilization: state.currentBattle.civilization,
          streak: state.streak,
        });
        actions.recordBattleResult({
          battleId: state.currentBattle.id,
          correct: true,
          hintsUsed: state.hintsUsed,
          difficulty: state.currentBattle.difficulty,
          rematch: state.isRematch,
        });
      }
    } else if (prev === 'playing' && curr === 'lost') {
      playSound('giveUp');
      if (state.currentBattle) {
        analytics.battleLost(state.gameMode, state.currentBattle.difficulty, state.hintsUsed);
        recordResult({
          battleId: state.currentBattle.id,
          civilization: state.currentBattle.civilization,
          difficulty: state.currentBattle.difficulty,
          correct: false,
          hintsUsed: state.hintsUsed,
          timestamp: Date.now(),
        });
        achievementsSystem.recordGameResult({
          correct: false,
          hintsUsed: state.hintsUsed,
          difficulty: state.currentBattle.difficulty,
          civilization: state.currentBattle.civilization,
          streak: 0,
        });
        actions.recordBattleResult({
          battleId: state.currentBattle.id,
          correct: false,
          hintsUsed: state.hintsUsed,
          difficulty: state.currentBattle.difficulty,
          rematch: state.isRematch,
        });
      }
    } else if (curr === 'completed') {
      playSound('complete');
      analytics.gameCompleted(state.gameMode, state.score, state.correctGuesses);
      // If we were creating a challenge, finish it and generate the share link
      if (challenge.state.phase === 'creating') {
        challenge.finishCreating(
          state.score,
          state.correctGuesses,
          state.selectedDifficulty,
          state.selectedCivilization
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.gameStatus, state.streak, state.currentBattle, state.hintsUsed, playSound, recordResult]);

  // Sound for hint reveals
  useEffect(() => {
    if (state.revealedHints.length > prevRevealedHints.current) {
      playSound('hint');
    }
    prevRevealedHints.current = state.revealedHints.length;
  }, [state.revealedHints.length, playSound]);

  // Sound for wrong answers (gameStatus stays 'playing' but totalGuesses increases)
  const prevTotalGuesses = useRef(state.totalGuesses);
  useEffect(() => {
    if (state.totalGuesses > prevTotalGuesses.current && state.gameStatus === 'playing') {
      playSound('incorrect');
    }
    prevTotalGuesses.current = state.totalGuesses;
  }, [state.totalGuesses, state.gameStatus, playSound]);

  // Daily finished: persist locally, grow the streak, then ask the server how
  // everyone else did. The local write happens first so a network failure
  // never costs the player their result.
  useEffect(() => {
    if (state.gameMode !== 'daily' || daily.state.phase !== 'result') return;
    const { dateKey, score, correctGuesses, marks } = daily.state;
    if (submittedDayRef.current === dateKey) return;
    submittedDayRef.current = dateKey;

    daily.persistToday({ score, correct: correctGuesses, marks });
    recordDailyCompletion(dateKey);
    const streakAfter = advanceStreak(streakRaw, dateKey).currentStreak;

    setCommunityLoading(true);
    submitDailyResult({ dateKey, score, correct: correctGuesses, marks }, token)
      .then(resp => {
        daily.updateCommunity(dateKey, resp, true);
        if (resp.streak) mergeServerStreak(serverStreakToLocal(resp.streak));
        analytics.dailyCompleted(correctGuesses, resp.streak?.currentStreak ?? streakAfter, resp.beatPercent);
      })
      .catch(() => {
        analytics.dailyCompleted(correctGuesses, streakAfter, null);
      })
      .finally(() => setCommunityLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.gameMode, daily.state.phase, daily.state.dateKey]);

  // Revisiting the daily after finishing it: refresh the community view so
  // the leaderboard and percentile reflect players who finished later.
  useEffect(() => {
    if (state.gameMode !== 'daily' || daily.state.phase !== 'intro' || !daily.isCompletedToday) return;
    let cancelled = false;
    setCommunityLoading(true);
    fetchDailyCommunity(daily.todayKey, token)
      .then(community => { if (!cancelled) daily.updateCommunity(daily.todayKey, community); })
      .catch(() => { /* keep whatever snapshot we have */ })
      .finally(() => { if (!cancelled) setCommunityLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.gameMode, daily.state.phase, daily.isCompletedToday, daily.todayKey, token]);

  // Opened a shared link (?challenge=...): show the invite. A daily shared on
  // the same day opens today's daily instead, so the friend gets the real
  // thing (and a streak) rather than a replay.
  const handledShareLink = useRef(false);
  useEffect(() => {
    const c = challenge.state.challenge;
    if (handledShareLink.current || challenge.state.phase !== 'viewing' || !c) return;
    handledShareLink.current = true;
    analytics.sharedLinkOpened(c.kind ?? 'challenge');
    const url = new URL(window.location.href);
    url.searchParams.delete('challenge');
    window.history.replaceState({}, '', url.toString());
    // Map runs aren't replayable as a challenge (yet): send them to map mode,
    // as the /s/ share page does.
    if (c.kind === 'map') {
      challenge.reset();
      actions.setMode('map');
      return;
    }
    if (c.kind === 'daily' && c.dayNumber === getDailyNumber(daily.todayKey) && !daily.isCompletedToday) {
      challenge.reset();
      actions.setMode('daily');
      return;
    }
    actions.setMode('challenge');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge.state.phase, challenge.state.challenge]);

  // Leaderboard unreachable: re-send today's result (the server keeps the
  // first score for a day, so this is safe to repeat) and show what comes back.
  const retryCommunity = () => {
    const rec = daily.todayResult;
    if (!rec) return;
    setCommunityLoading(true);
    submitDailyResult({ dateKey: daily.todayKey, score: rec.score, correct: rec.correct, marks: rec.marks }, token)
      .then(resp => daily.updateCommunity(daily.todayKey, resp, true))
      .catch(() => { /* still offline */ })
      .finally(() => setCommunityLoading(false));
  };

  // Account sync. On every load with a token: pull the server streak (a new
  // device starts at 0 locally). On a sign-in during this session: also push
  // local stats up and re-send today's daily result so the leaderboard shows
  // a name instead of an anonymous id.
  useEffect(() => {
    if (!token || lastSyncedToken.current === token) return;
    lastSyncedToken.current = token;
    const signedInThisSession = token !== initialToken.current;
    const todayRecord = daily.todayResult;

    (async () => {
      try {
        if (signedInThisSession) {
          await migrateLocalStats(token, streakRaw).catch(() => undefined);
          if (todayRecord) {
            const resp = await submitDailyResult(
              { dateKey: daily.todayKey, score: todayRecord.score, correct: todayRecord.correct, marks: todayRecord.marks },
              token,
            );
            daily.updateCommunity(daily.todayKey, resp, true);
            if (resp.streak) mergeServerStreak(serverStreakToLocal(resp.streak));
            return;
          }
        }
        const server = await fetchServerStreak(token);
        mergeServerStreak(server);
      } catch {
        // Offline or server hiccup: local data stands until next time.
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const isDailyMode = state.gameMode === 'daily';
  const isChallengeMode = state.gameMode === 'challenge';
  const dailyNumber = getDailyNumber(daily.todayKey);
  const isDailyPlaying = isDailyMode && daily.state.phase === 'playing';
  const isChallengePlaying = isChallengeMode && challenge.state.phase === 'playing';

  const handleStartGame = () => {
    analytics.gameStart(state.gameMode, state.selectedDifficulty, state.selectedCivilization);
    if (isDailyPlaying) {
      // Daily mode - load next daily battle via startBattleById
      const battle = daily.getCurrentBattle();
      if (battle) actions.startBattleById(battle.id);
    } else if (isChallengePlaying) {
      // Challenge mode - load next challenge battle
      const battle = challenge.getCurrentBattle();
      if (battle) actions.startBattleById(battle.id);
    } else {
      actions.startGame();
    }
  };

  const handleNextBattle = () => {
    if (isCampaignActive && campaign.state.phase === 'playing') {
      const isWin = state.gameStatus === 'won';
      const battleScore = state.currentBattle
        ? calculateScore(state.hintsUsed, state.currentBattle.difficulty, state.streak - (isWin ? 1 : 0))
        : 0;
      campaign.actions.recordResult(isWin, isWin ? battleScore : 0);
      campaign.actions.advanceFromResult();
      return;
    }
    if (isDailyPlaying) {
      // Daily mode - record result and advance
      const isWin = state.gameStatus === 'won';
      const battleScore = state.currentBattle
        ? calculateScore(state.hintsUsed, state.currentBattle.difficulty, state.streak - (isWin ? 1 : 0))
        : 0;
      daily.recordBattleResult(isWin, isWin ? battleScore : 0, state.hintsUsed);
      daily.advanceToNext();
      // Start next battle if there is one
      const nextBattle = daily.getCurrentBattle();
      if (nextBattle && daily.state.currentIndex < daily.state.battles.length - 1) {
        actions.startBattleById(daily.state.battles[daily.state.currentIndex + 1].id);
      } else {
        // Last daily battle: clear the board. Otherwise the final battle's
        // result (with its "Next Battle" button) stayed under the daily
        // summary and led into endless random battles.
        actions.resetGame();
      }
      return;
    }
    if (isChallengePlaying) {
      const isWin = state.gameStatus === 'won';
      const battleScore = state.currentBattle
        ? calculateScore(state.hintsUsed, state.currentBattle.difficulty, state.streak - (isWin ? 1 : 0))
        : 0;
      challenge.recordBattleResult(isWin, isWin ? battleScore : 0);
      challenge.advanceToNext();
      const nextBattle = challenge.getCurrentBattle();
      if (nextBattle && challenge.state.currentIndex < challenge.state.battles.length - 1) {
        actions.startBattleById(challenge.state.battles[challenge.state.currentIndex + 1].id);
      } else {
        actions.resetGame(); // last battle: same reason as the daily branch above
      }
      return;
    }
    actions.nextBattle(challenge.state.phase === 'creating' ? CHALLENGE_ROUNDS : ROUNDS_PER_GAME);
  };

  const isCampaignActive = state.gameMode === 'campaign' && campaign.state.phase !== 'select';
  const isDailyActive = isDailyMode && daily.state.phase !== 'intro';
  const isChallengeActive = isChallengeMode && challenge.state.phase !== 'idle';
  const isPlaying = state.gameStatus === 'playing';
  const isResult = state.gameStatus === 'won' || state.gameStatus === 'lost';
  const isIdle = state.gameStatus === 'idle' && !isCampaignActive && !isDailyActive && !isChallengeActive;

  return (
    <Layout
      dailyStreak={dailyStreak}
      onOpenStats={() => setShowStatsPanel(true)}
      onOpenAchievements={() => setShowAchievements(true)}
      achievementCount={{ unlocked: achievementsSystem.unlockedCount, total: achievementsSystem.totalAchievements }}
      onLogoClick={actions.resetGame}
      quiet={isPlaying || isResult || state.gameStatus === 'loading'}
    >
      <SEOHead
        title={t('discovery.title')}
        description={t('discovery.description')}
        canonical="https://battleguess.app"
        path="/"
        pageName={t('discovery.title')}
        datePublished={SITE_LAUNCH_DATE}
        pageExtra={{ mainEntity: { '@id': homeUrl + '#app' } }}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': homeUrl + '#app',
          name: 'BattleGuess',
          alternateName: t('discovery.title'),
          url: homeUrl,
          description: t('discovery.description'),
          applicationCategory: 'GameApplication',
          applicationSubCategory: 'Educational trivia game',
          operatingSystem: 'Any (web browser)',
          browserRequirements: 'Requires JavaScript',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          author: { '@id': CREATOR_ID },
          publisher: { '@id': ORGANIZATION_ID },
          image: 'https://battleguess.app/og-image.jpg',
          screenshot: 'https://battleguess.app/og-image.jpg',
          genre: ['Educational', 'Trivia', 'History'],
          keywords: 'guess the battle, military history quiz, history trivia game, daily history quiz',
          inLanguage: i18n.language,
          datePublished: SITE_LAUNCH_DATE,
        }}
      />
      <div className="space-y-4 sm:space-y-6 pb-6 sm:pb-8">

        {/* Selectors row */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex flex-wrap items-start justify-center gap-2 sm:gap-3"
        >
          {(isIdle || isResult || state.gameStatus === 'completed' || (state.gameMode === 'campaign' && campaign.state.phase === 'select') || (isCampaignActive && campaign.state.phase === 'complete')) && (
            <ModeSelector
              selected={state.gameMode}
              onSelect={actions.setMode}
              disabled={state.gameStatus === 'loading' || isResult}
            />
          )}
          {state.gameMode !== 'daily' && (
            <>
              <CivilizationSelector
                selected={state.selectedCivilization}
                onSelect={actions.selectCivilization}
                disabled={state.gameStatus === 'loading'}
              />
              <DifficultySelector
                selected={state.selectedDifficulty}
                onSelect={actions.selectDifficulty}
                disabled={state.gameStatus === 'loading'}
              />
            </>
          )}
        </motion.div>

        {/* Today's daily: the front door for returning players */}
        {isIdle && state.gameMode !== 'daily' && (
          <DailyCard
            dayNumber={dailyNumber}
            streak={dailyStreak}
            completed={daily.todayResult ? {
              correct: daily.todayResult.correct,
              total: DAILY_BATTLE_COUNT,
              marks: daily.todayResult.marks,
              beatPercent: daily.todayResult.community?.beatPercent ?? null,
            } : undefined}
            onOpen={() => actions.setMode('daily')}
          />
        )}

        {/* Main Game Card */}
        <Card variant="elevated" glow={isPlaying}>
          <Suspense fallback={<div className="h-64" />}>
          <AnimatePresence mode="wait">
            {/* Campaign Selector */}
            {state.gameStatus === 'idle' && state.gameMode === 'campaign' && campaign.state.phase === 'select' && (
              <motion.div
                key="campaign-select"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CampaignSelector
                  campaigns={campaign.campaigns}
                  progress={campaign.progress}
                  onSelect={campaign.actions.selectCampaign}
                />
              </motion.div>
            )}

            {/* Campaign Narrative */}
            {isCampaignActive && (campaign.state.phase === 'narrative-pre' || campaign.state.phase === 'narrative-post') && campaign.state.campaign && (
              <motion.div
                key={`campaign-narrative-${campaign.state.currentBattleIndex}-${campaign.state.phase}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CampaignNarrative
                  text={campaign.state.narrativeText}
                  campaignName={campaign.state.campaign.name}
                  battleIndex={campaign.state.currentBattleIndex}
                  totalBattles={campaign.state.totalBattles}
                  isOutro={campaign.state.phase === 'narrative-post'}
                  onContinue={() => {
                    if (campaign.state.phase === 'narrative-post') {
                      campaign.actions.completeCampaign();
                    } else {
                      if (campaign.state.currentBattleIndex === 0) {
                        analytics.gameStart('campaign', 'mixed', campaign.state.campaign?.id ?? 'unknown');
                      }
                      campaign.actions.startBattle();
                      // Start the regular game engine with the specific campaign battle
                      if (campaign.state.campaign) {
                        const battleId = campaign.state.campaign.battleIds[campaign.state.currentBattleIndex];
                        actions.startBattleById(battleId);
                      }
                    }
                  }}
                />
              </motion.div>
            )}

            {/* Campaign Complete */}
            {isCampaignActive && campaign.state.phase === 'complete' && campaign.state.campaign && (
              <motion.div
                key="campaign-complete"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <CampaignComplete
                  campaignName={campaign.state.campaign.name}
                  campaignIcon={campaign.state.campaign.icon}
                  score={campaign.state.score}
                  correctGuesses={campaign.state.correctGuesses}
                  totalBattles={campaign.state.totalBattles}
                  onBackToSelect={campaign.actions.backToSelect}
                />
              </motion.div>
            )}

            {/* Daily Challenge Intro */}
            {isDailyMode && daily.state.phase === 'intro' && state.gameStatus === 'idle' && (
              <motion.div
                key="daily-intro"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <DailyChallengeIntro
                  onStart={() => {
                    analytics.gameStart('daily', 'mixed', 'all');
                    daily.startDaily();
                    // Start first daily battle
                    const battleIds = getDailyBattleIds(getDailyDateKey());
                    if (battleIds.length > 0) {
                      actions.startBattleById(battleIds[0]);
                      // Prefetch all daily battle images so they're cached for later rounds
                      battleIds.slice(1).forEach(id => {
                        const img = new Image();
                        img.src = getImageForBattle(id);
                      });
                    }
                  }}
                  dayNumber={dailyNumber}
                  streak={dailyStreak}
                  streakAtRisk={dailyStreak > 0 && !daily.isCompletedToday}
                  battleCount={DAILY_BATTLE_COUNT}
                  completed={daily.todayResult ? {
                    score: daily.todayResult.score,
                    correctGuesses: daily.todayResult.correct,
                    totalBattles: DAILY_BATTLE_COUNT,
                    marks: daily.todayResult.marks,
                    community: daily.todayResult.community,
                    communityLoading,
                    isAuthenticated,
                    todayKey: daily.todayKey,
                    battleIds: getDailyBattleIds(daily.todayKey),
                    playerName,
                    onRetryCommunity: retryCommunity,
                  } : undefined}
                />
              </motion.div>
            )}

            {/* Daily Challenge Result */}
            {isDailyMode && daily.state.phase === 'result' && (
              <motion.div
                key="daily-result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <DailyResult
                  dayNumber={dailyNumber}
                  score={daily.state.score}
                  correctGuesses={daily.state.correctGuesses}
                  totalBattles={daily.state.battles.length}
                  marks={daily.state.marks}
                  streak={dailyStreak}
                  community={daily.todayResult?.community}
                  communityLoading={communityLoading}
                  isAuthenticated={isAuthenticated}
                  todayKey={daily.todayKey}
                  battleIds={daily.state.battles.map(b => b.id)}
                  playerName={playerName}
                  onRetryCommunity={retryCommunity}
                  onBack={() => {
                    daily.reset();
                    actions.resetGame();
                  }}
                />
              </motion.div>
            )}

            {/* Challenge Invite (someone shared a challenge link) */}
            {isChallengeMode && challenge.state.phase === 'viewing' && challenge.state.challenge && (
              <motion.div
                key="challenge-invite"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ChallengeInvite
                  challenge={challenge.state.challenge}
                  isLoading={challenge.state.isLoading}
                  onAccept={() => {
                    challenge.startChallenge();
                    analytics.challengeAccepted();
                    if (challenge.state.battles[0]) {
                      actions.startBattleById(challenge.state.battles[0].id);
                      // Prefetch remaining challenge battle images
                      challenge.state.battles.slice(1).forEach(b => {
                        const img = new Image();
                        img.src = getImageForBattle(b.id);
                      });
                    }
                  }}
                  onDecline={() => {
                    challenge.reset();
                    actions.setMode('classic');
                  }}
                />
              </motion.div>
            )}

            {/* Challenge Result */}
            {isChallengeMode && challenge.state.phase === 'result' && challenge.state.challenge && (
              <motion.div
                key="challenge-result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ChallengeResult
                  challenge={challenge.state.challenge}
                  playerScore={challenge.state.score}
                  playerCorrect={challenge.state.correctGuesses}
                  attempts={challenge.state.attempts}
                  onCreateNew={() => {
                    // Create a challenge from the current game state
                    challenge.reset();
                    actions.setMode('classic');
                  }}
                  onBack={() => {
                    challenge.reset();
                    actions.setMode('classic');
                    actions.resetGame();
                  }}
                />
              </motion.div>
            )}

            {/* Challenge Mode - idle, create a challenge */}
            {isChallengeMode && challenge.state.phase === 'idle' && state.gameStatus === 'idle' && (
              <motion.div
                key="challenge-create"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-5"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="w-20 h-20 mx-auto bg-gradient-to-br from-red-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
                >
                  <span className="text-3xl">⚔️</span>
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold text-primary-800">Challenge a Friend</h2>
                  <p className="text-gray-600 text-sm mt-2 max-w-sm mx-auto">
                    Play 5 battles, then share a challenge link. Your friend will play the same battles and try to beat your score!
                  </p>
                </div>
                <div className="space-y-3">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => {
                      challenge.startCreating();
                      analytics.challengeCreated();
                      actions.startGame();
                    }}
                    className="w-full"
                  >
                    Start Challenge
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Idle State - Welcome Screen (non-campaign, non-daily, non-challenge) */}
            {isIdle && state.gameMode !== 'campaign' && state.gameMode !== 'daily' && state.gameMode !== 'challenge' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center space-y-6"
              >
                <BattleImage imageUrl={null} isLoading={false} />

                <div className="space-y-2 sm:space-y-3">
                  <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">
                    {t('game.welcome')}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-bold text-primary-800">
                    {t('game.welcomeHeading')}
                  </h1>
                  <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">
                    {i18n.language !== 'en' ? t('gameModesData.' + state.gameMode + '.longDesc') : state.gameMode === 'reverse-year'
                      ? "You'll be given a battle name — can you guess the year it took place?"
                      : isMapMode
                        ? `You'll see a famous battle. Drop a pin where it was fought: the closer, the more points. ${ROUNDS_PER_GAME} battles per run.`
                        : `You'll be shown an image of a famous historical battle. Name it! ${ROUNDS_PER_GAME} battles per run.`
                    }
                  </p>
                </div>

                <div className="space-y-3">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStartGame}
                    className="w-full sm:w-auto px-12"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {t('game.startGame')}
                  </Button>
                  <div className="flex justify-center">
                    <MusicTrackSelector
                      tracks={tracks}
                      currentTrackId={currentTrackId}
                      onChangeTrack={changeTrack}
                      isMuted={isMuted}
                      onToggleMute={toggleMute}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Loading State */}
            {state.gameStatus === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12"
              >
                <BattleImage imageUrl={null} isLoading={true} />
                <p className="mt-4 text-primary-600">Preparing your battle...</p>
              </motion.div>
            )}

            {/* Daily/Challenge Progress Bar */}
            {isPlaying && isDailyPlaying && (
              <DailyProgress
                current={daily.state.currentIndex}
                total={daily.state.battles.length}
                score={daily.state.score}
                marks={daily.state.marks}
              />
            )}
            {isPlaying && isChallengePlaying && challenge.state.challenge && (
              <ChallengeProgress
                creatorName={challenge.state.challenge.creatorName}
                creatorScore={challenge.state.challenge.creatorScore}
                current={challenge.state.currentIndex}
                total={challenge.state.battles.length}
                playerScore={challenge.state.score}
              />
            )}

            {/* Playing State */}
            {isPlaying && state.currentBattle && (() => {
              const liveShareData = {
                score: state.score,
                accuracy: state.totalGuesses > 0 ? Math.round((state.correctGuesses / state.totalGuesses) * 100) : 0,
                streak: state.streak,
                rank: state.streak >= 10 ? 'Unstoppable' : state.streak >= 5 ? 'On Fire' : state.streak >= 3 ? 'Hot Streak' : 'Commander',
                battlesWon: state.correctGuesses,
                totalBattles: state.totalGuesses,
                battleResults: state.battleResults,
              };
              return (
              <motion.div
                key="playing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {state.isRematch && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mx-auto w-fit rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800"
                  >
                    🔁 Rematch: you missed this one before
                  </motion.div>
                )}
                {isMapMode && (
                  <div className="text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-500">Where was it fought?</p>
                    <h2 className="text-xl sm:text-2xl font-bold text-primary-800">
                      {state.currentBattle.name} <span className="font-medium text-primary-500">({state.currentBattle.year < 0 ? `${Math.abs(state.currentBattle.year)} BCE` : state.currentBattle.year})</span>
                    </h2>
                  </div>
                )}
                {/* Reverse mode: show battle name + question */}
                {isReverseMode ? (
                  <ReversePrompt
                    battleName={state.currentBattle.name}
                  />
                ) : (
                  /* Classic/Timed: show battle image */
                  <BattleImage
                    activeBattleId={state.currentBattle.id}
                    imageUrl={state.imageUrl}
                    isLoading={state.isImageLoading}
                    battleName={state.currentBattle.name}
                    battleYear={state.currentBattle.year}
                  />
                )}


                {/* Guess Input - varies by mode */}
                {isMapMode ? (
                  <MapGuessBoard key={state.currentBattle.id} onGuess={actions.submitMapGuess} />
                ) : isReverseMode ? (
                  <ReverseGuessInput
                    key={state.currentBattle.id}
                    mode={state.gameMode}
                    onSubmit={actions.submitGuess}
                    disabled={false}
                    onGiveUp={actions.giveUp}
                    actualYear={state.currentBattle.year}
                  />
                ) : (
                  <GuessInput
                    key={state.currentBattle.id}
                    onSubmit={actions.submitGuess}
                    disabled={!state.imageUrl}
                    onGiveUp={actions.giveUp}
                    hints={state.currentBattle.hints}
                    revealedHints={state.revealedHints}
                    onRevealHint={actions.revealHint}
                  />
                )}

                {/* Score Display + Share - Below guess input */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <ScoreDisplay
                    score={state.score}
                    streak={state.streak}
                    bestStreak={state.bestStreak}
                    showStats={state.score > 0 || state.streak > 0 || state.bestStreak > 0}
                    shareData={isReverseMode || isMapMode ? undefined : liveShareData}
                  />
                </motion.div>

                {/* Difficulty Badge + Music Toggle */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    state.currentBattle.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                    state.currentBattle.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {state.currentBattle.difficulty.charAt(0).toUpperCase() + state.currentBattle.difficulty.slice(1)}
                  </span>
                  {!isMapMode && (
                    <span className="text-sm text-gray-500">
                      • {t('game.potential')}: {calculateScore(0, state.currentBattle.difficulty, state.streak)} {t('game.pts')}
                    </span>
                  )}
                  <MusicTrackSelector
                    tracks={tracks}
                    currentTrackId={currentTrackId}
                    onChangeTrack={changeTrack}
                    isMuted={isMuted}
                    onToggleMute={toggleMute}
                  />
                </div>

                {/* Mascot rendered outside card as fixed overlay */}
              </motion.div>
              );
            })()}

            {/* Result State */}
            {isResult && state.currentBattle && (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Map mode: reveal the pin vs the battle; otherwise the battle image */}
                <div className="mb-4">
                  {isMapMode && state.mapGuess && battleCoordinates[state.currentBattle.id] ? (
                    <MapGuessBoard
                      reveal={{
                        guess: { lat: state.mapGuess.lat, lng: state.mapGuess.lng },
                        target: battleCoordinates[state.currentBattle.id],
                        km: state.mapGuess.km,
                        points: state.mapGuess.points,
                        label: state.currentBattle.name,
                      }}
                    />
                  ) : (
                    <BattleImage
                      imageUrl={state.imageUrl}
                      isLoading={false}
                      battleName={state.currentBattle.name}
                      battleYear={state.currentBattle.year}
                    />
                  )}
                </div>

                {/* Next Battle button directly under image for mobile convenience */}
                <div className="mb-6 flex justify-center">
                  <Button variant="primary" size="lg" onClick={handleNextBattle} className="w-full max-w-xs">
                    {t('result.nextBattle')}
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Button>
                </div>

                <ResultFeedback
                  isWin={state.gameStatus === 'won'}
                  battle={state.currentBattle}
                  score={isMapMode && state.mapGuess ? state.mapGuess.points : calculateScore(state.hintsUsed, state.currentBattle.difficulty, state.streak - 1)}
                  hintsUsed={state.hintsUsed}
                  streak={state.streak}
                  onNextBattle={handleNextBattle}
                  totalScore={state.score}
                  correctGuesses={state.correctGuesses}
                  totalGuesses={state.totalGuesses}
                  bestStreak={state.bestStreak}
                  battleResults={state.battleResults}
                  isRematch={state.isRematch}
                  mapKm={isMapMode ? state.mapGuess?.km : undefined}
                  rematchOnMiss={state.gameMode === 'classic' || state.gameMode === 'daily' || state.gameMode === 'challenge' || state.gameMode === 'campaign'}
                />
              </motion.div>
            )}

            {/* Challenge Share Link */}
            {challenge.state.phase === 'share' && challenge.state.challengeUrl && (
              <motion.div
                key="challenge-share"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ChallengeShare
                  url={challenge.state.challengeUrl}
                  score={challenge.state.score}
                  correctGuesses={challenge.state.correctGuesses}
                  totalBattles={challenge.state.playedBattleIds.length}
                  onDone={() => {
                    challenge.reset();
                    actions.resetGame();
                  }}
                />
              </motion.div>
            )}

            {/* Completed State - All battles finished */}
            {state.gameStatus === 'completed' && challenge.state.phase !== 'share' && (
              <motion.div
                key="completed"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <GameComplete
                  score={state.score}
                  correctGuesses={state.correctGuesses}
                  totalGuesses={state.totalGuesses}
                  bestStreak={state.bestStreak}
                  totalBattles={state.battleResults.length || totalBattlesInPool}
                  battleResults={state.battleResults}
                  mode={state.gameMode}
                  challengeUrl={state.battleResults.length > 0 ? playableShareUrl({
                    t: isMapMode ? 'map' : 'run',
                    b: state.battleResults.map(r => r.battleId),
                    s: state.score,
                    c: state.correctGuesses,
                    n: playerName,
                    m: marksFromResults(state.battleResults),
                    d: state.selectedDifficulty,
                    v: state.selectedCivilization,
                  }) : undefined}
                  onPlayAgain={() => { actions.resetGame(); actions.startGame(); }}
                  onPlayDaily={state.gameMode === 'classic' && !daily.isCompletedToday ? () => {
                    analytics.dailyCtaClick('game_complete');
                    actions.setMode('daily');
                  } : undefined}
                  footer={!isAuthenticated ? (
                    <SaveProgressCTA
                      placement="game_complete"
                      title="This run wasn't saved"
                      message="Anonymous games don't count toward stats or achievements. A free account keeps every run, plus your daily streak."
                      modalHeading="Save your progress"
                      modalSubheading="Free account. Stats, achievements and your daily streak, kept."
                    />
                  ) : undefined}
                />
              </motion.div>
            )}
          </AnimatePresence>
          </Suspense>
        </Card>

        {/* Game Stats (when playing) */}
        {(isPlaying || isResult) && !isDailyActive && !isCampaignActive && !(isChallengeActive && challenge.state.phase !== 'creating') && (() => {
          const runLength = challenge.state.phase === 'creating' ? CHALLENGE_ROUNDS : ROUNDS_PER_GAME;
          const done = state.battleResults.length;
          const current = Math.min(runLength, isResult ? done : done + 1);
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-1.5 text-sm font-medium text-primary-600"
            >
              <div className="flex gap-1.5" aria-hidden>
                {Array.from({ length: runLength }, (_, i) => {
                  const r = state.battleResults[i];
                  const color = r ? (!r.correct ? 'bg-red-500' : r.hintsUsed > 0 ? 'bg-yellow-500' : 'bg-green-500')
                    : i === done ? 'bg-primary-400 animate-pulse' : 'bg-primary-100';
                  return <span key={i} className={`w-3 h-3 rounded-full ${color}`} />;
                })}
              </div>
              <span>Battle {current} of {runLength} · {state.correctGuesses} correct</span>
            </motion.div>
          );
        })()}

        {/* Crawlable explore block (idle homepage only) */}
        {isIdle && <ExploreSection />}
      </div>

      {/* Mascot Hint Character - fixed overlay outside the card */}
      {isPlaying && state.currentBattle && !isReverseMode && !isMapMode && (
        <Suspense fallback={null}>
          <GeneralMascot
            hints={state.currentBattle.hints}
            revealedHints={state.revealedHints}
            onRevealHint={actions.revealHint}
            disabled={!state.imageUrl}
            side={state.totalGuesses % 2 === 0 ? 'left' : 'right'}
            mascotImage={state.totalGuesses % 2 === 0 ? '/mascot.webp' : '/mascot-roman.webp'}
            mascotAlt={state.totalGuesses % 2 === 0 ? 'Napoleon Battle Guide' : 'Roman Battle Guide'}
          />
        </Suspense>
      )}

      {/* Stats Panel (lazy-loaded) */}
      <Suspense fallback={null}>
        <StatsPanel
          isOpen={showStatsPanel}
          onClose={() => setShowStatsPanel(false)}
          total={total}
          accuracy={accuracy}
          avgHints={avgHints}
          byCivilization={byCivilization}
          byDifficulty={byDifficulty}
          bestStreak={state.bestStreak}
        />
      </Suspense>

      {/* Achievements */}
      <Suspense fallback={null}>
        <AchievementPopup
          achievement={achievementsSystem.newlyUnlocked}
          onDismiss={() => {
            if (achievementsSystem.newlyUnlocked) {
              analytics.achievementUnlocked(achievementsSystem.newlyUnlocked.id);
            }
            achievementsSystem.dismissPopup();
          }}
        />
      </Suspense>
      <Suspense fallback={null}>
        <AchievementsList
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
          unlocked={achievementsSystem.unlocked}
        />
      </Suspense>

    </Layout>
  );
}

export default App;
