/**
 * Sky Pulse — Score System
 */

import {GAME_CONFIG} from '../constants/GameConfig';

export interface ScoreState {
  current: number;
  best: number;
  sessionBest: number;
  coinsEarned: number;
  gemsEarned: number;
  milestoneReached: number | null;
}

export function createScoreState(bestScore: number): ScoreState {
  return {
    current: 0,
    best: bestScore,
    sessionBest: 0,
    coinsEarned: 0,
    gemsEarned: 0,
    milestoneReached: null,
  };
}

export function incrementScore(state: ScoreState): ScoreState {
  const next = state.current + 1;
  const isNewBest = next > state.best;
  const isNewSessionBest = next > state.sessionBest;

  // Check milestone
  const milestone = GAME_CONFIG.SCORE_MILESTONES.find(m => m === next) ?? null;

  // Earn passive gems at milestones
  const gemsEarned = milestone
    ? state.gemsEarned + GAME_CONFIG.GEM_PASSIVE_EARN_RATE
    : state.gemsEarned;

  return {
    ...state,
    current: next,
    best: isNewBest ? next : state.best,
    sessionBest: isNewSessionBest ? next : state.sessionBest,
    milestoneReached: milestone,
    gemsEarned,
  };
}

export function addCoins(state: ScoreState, amount: number): ScoreState {
  return {...state, coinsEarned: state.coinsEarned + amount};
}

export function isMilestone(score: number): boolean {
  return GAME_CONFIG.SCORE_MILESTONES.includes(
    score as (typeof GAME_CONFIG.SCORE_MILESTONES)[number],
  );
}
