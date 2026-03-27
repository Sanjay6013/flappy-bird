/**
 * Sky Pulse — useGameState hook
 *
 * Centralizes game lifecycle management.
 */

import {useCallback, useRef} from 'react';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore} from '@/store/progressSlice';
import {AudioService} from '@/services/AudioService';
import {AdService} from '@/services/AdService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {StorageService} from '@/services/StorageService';
import {LeaderboardService} from '@/services/LeaderboardService';
import {AchievementService} from '@/services/AchievementService';

export function useGameState() {
  const {
    phase,
    score,
    bestScore,
    coinsThisRun,
    gemsThisRun,
    setPhase,
    incrementScore,
    addCoins,
    addGems,
    onGameOver,
    onContinue,
    resetRun,
    setBestScore,
  } = useGameStore();

  const {updateLifetimeStats} = usePlayerStore();
  const {updateDailyChallengeProgress} = useProgressStore();

  const sessionStartTime = useRef<number>(Date.now());

  const startGame = useCallback(async () => {
    sessionStartTime.current = Date.now();
    setPhase('countdown');
    AudioService.playMusic('game');
    await AnalyticsService.trackGameStart('normal');
  }, [setPhase]);

  const handleScore = useCallback(() => {
    incrementScore();

    // Track daily challenge progress and detect completion
    const dcBefore = useProgressStore.getState().dailyChallenge;
    const wasCompleted = dcBefore?.completed ?? true;
    updateDailyChallengeProgress(1);
    const dcAfter = useProgressStore.getState().dailyChallenge;

    if (dcAfter && !wasCompleted && dcAfter.completed) {
      // Daily challenge just completed — increment lifetime counter
      const player = usePlayerStore.getState();
      player.incrementDailyChallengesCompleted();
      StorageService.setDailyChallengesCompleted(
        usePlayerStore.getState().dailyChallengesCompleted,
      ).catch(() => {});
    }

    // Persist daily challenge progress so it survives app restarts
    if (dcAfter) {
      StorageService.setDailyChallengeProgress(
        dcAfter.date,
        dcAfter.current,
        dcAfter.completed,
      ).catch(() => {});
    }
  }, [incrementScore, updateDailyChallengeProgress]);

  const handleCoinCollected = useCallback(
    (type: 'gold' | 'gem') => {
      if (type === 'gem') {
        addGems(1);
      } else {
        addCoins(1);
      }
      AudioService.playSFX('coin');
      AnalyticsService.trackCoinCollected(type);
    },
    [addCoins, addGems],
  );

  const handleDeath = useCallback(async () => {
    onGameOver();
    AudioService.playSFX('crash');
    AudioService.stopMusic();

    const sessionDuration = Date.now() - sessionStartTime.current;

    // Read live state from Zustand — avoids stale closure values.
    // handleDeath is captured once by the collision handler (mount) and
    // the game loop (countdown end), so closure values would be stale.
    const {
      score: currentScore,
      bestScore: currentBestScore,
      coinsThisRun: currentCoins,
      gemsThisRun: currentGems,
    } = useGameStore.getState();

    // Persist best score
    if (currentScore > currentBestScore) {
      await StorageService.setBestScore(currentScore);
      setBestScore(currentScore);
      await AnalyticsService.trackNewBest(currentScore);
    }

    // Update player lifetime stats (must happen before achievement check)
    updateLifetimeStats(currentScore, currentCoins, currentGems);

    // Check achievements — grants rewards and updates store
    // Fire-and-forget so it doesn't block the game-over transition
    AchievementService.checkAchievements().catch(() => {});

    // Persist updated coin/gem totals to AsyncStorage
    const {coins, gems} = usePlayerStore.getState();
    await StorageService.setCoins(coins);
    await StorageService.setGems(gems);

    // Submit to leaderboard (fire-and-forget — never block game-over UI)
    LeaderboardService.submitScore(currentScore).catch(() => {});

    // Track analytics
    await AnalyticsService.trackGameOver({
      score: currentScore,
      bestScore: Math.max(currentScore, currentBestScore),
      coinsEarned: currentCoins,
      gemsEarned: currentGems,
      usedContinue: false,
      sessionDurationMs: sessionDuration,
    });

    // Signal ad service
    AdService.onGameOver();

    setPhase('dead');
  }, [onGameOver, setBestScore, updateLifetimeStats, setPhase]);

  const handleContinue = useCallback(() => {
    onContinue();
    AudioService.playMusic('game');
  }, [onContinue]);

  const restart = useCallback(() => {
    resetRun();
  }, [resetRun]);

  return {
    phase,
    score,
    bestScore,
    coinsThisRun,
    gemsThisRun,
    startGame,
    handleScore,
    handleCoinCollected,
    handleDeath,
    handleContinue,
    restart,
  };
}
