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

  const handleScore = useCallback(
    (newScore: number) => {
      incrementScore();
      updateDailyChallengeProgress(1);
    },
    [incrementScore, updateDailyChallengeProgress],
  );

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

    // Persist best score
    if (score > bestScore) {
      await StorageService.setBestScore(score);
      setBestScore(score);
      await AnalyticsService.trackNewBest(score);
    }

    // Update player lifetime stats
    updateLifetimeStats(score, coinsThisRun, gemsThisRun);

    // Submit to leaderboard
    await LeaderboardService.submitScore(score);

    // Track analytics
    await AnalyticsService.trackGameOver({
      score,
      bestScore: Math.max(score, bestScore),
      coinsEarned: coinsThisRun,
      gemsEarned: gemsThisRun,
      usedContinue: false,
      sessionDurationMs: sessionDuration,
    });

    // Signal ad service
    AdService.onGameOver();

    setPhase('dead');
  }, [
    onGameOver,
    score,
    bestScore,
    coinsThisRun,
    gemsThisRun,
    setBestScore,
    updateLifetimeStats,
    setPhase,
  ]);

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
