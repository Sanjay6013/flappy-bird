/**
 * Sky Pulse — Difficulty System
 */

import {GAME_CONFIG} from '../constants/GameConfig';
import {getRemoteNumber} from '@/config/remoteConfig';

export interface DifficultyTier {
  minScore: number;
  maxScore: number;
  gapSize: number;
  speedMultiplier: number;
}

export function getCurrentTier(score: number): DifficultyTier {
  const tiers = GAME_CONFIG.DIFFICULTY_TIERS;
  for (const tier of tiers) {
    if (score >= tier.minScore && score <= tier.maxScore) {
      return tier;
    }
  }
  return tiers[tiers.length - 1];
}

export function getCurrentGapSize(score: number): number {
  const tier = getCurrentTier(score);
  // Allow Remote Config to override gap size
  const remoteGapSize = getRemoteNumber(`gap_size_score_${score}`, 0);
  if (remoteGapSize > 0) return remoteGapSize;
  return tier.gapSize;
}

export function getCurrentSpeed(score: number): number {
  const tier = getCurrentTier(score);
  const baseSpeed = getRemoteNumber('obstacle_speed_base', GAME_CONFIG.OBSTACLE_SPEED_BASE);
  return Math.min(baseSpeed * tier.speedMultiplier, GAME_CONFIG.OBSTACLE_SPEED_MAX);
}

export function getSpawnInterval(score: number): number {
  const base = getRemoteNumber('obstacle_spawn_interval_ms', GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS);
  // Spawn faster at higher scores
  const reduction = Math.min(score * 5, 400); // max 400ms faster
  return Math.max(base - reduction, 800);
}
