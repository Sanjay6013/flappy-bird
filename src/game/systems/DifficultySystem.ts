/**
 * Sky Pulse — Difficulty System
 */

import {GAME_CONFIG, DIFFICULTY_PRESETS} from '../constants/GameConfig';
import {getRemoteNumber} from '@/config/remoteConfig';
import {useSettingsStore} from '@/store/settingsSlice';

function getDifficultyPreset() {
  const level = useSettingsStore.getState().difficulty;
  return DIFFICULTY_PRESETS[level];
}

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
  const base = remoteGapSize > 0 ? remoteGapSize : tier.gapSize;
  return base * getDifficultyPreset().gapMultiplier;
}

export function getCurrentSpeed(score: number): number {
  const tier = getCurrentTier(score);
  const baseSpeed = getRemoteNumber('obstacle_speed_base', GAME_CONFIG.OBSTACLE_SPEED_BASE);
  const scaled = baseSpeed * tier.speedMultiplier * getDifficultyPreset().speedMultiplier;
  return Math.min(scaled, GAME_CONFIG.OBSTACLE_SPEED_MAX);
}

export function getSpawnInterval(score: number): number {
  const base = getRemoteNumber(
    'obstacle_spawn_interval_ms',
    GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS,
  );
  // Spawn faster at higher scores
  const reduction = Math.min(score * 5, 400); // max 400ms faster
  return Math.max(base - reduction, 800) * getDifficultyPreset().spawnMultiplier;
}

export function getDifficultyGravity(): number {
  const base = getRemoteNumber('gravity', GAME_CONFIG.GRAVITY);
  return base * getDifficultyPreset().gravityMultiplier;
}

export function getDifficultyFlapImpulse(): number {
  const base = getRemoteNumber('flap_impulse', GAME_CONFIG.FLAP_IMPULSE);
  // Flap impulse is negative; scale magnitude by gravityMultiplier so the
  // upward kick stays proportional to gravity across all difficulty levels.
  return base * getDifficultyPreset().gravityMultiplier;
}

export function getDifficultyMaxFallSpeed(): number {
  const base = getRemoteNumber('max_fall_speed', GAME_CONFIG.MAX_FALL_SPEED);
  return base * getDifficultyPreset().gravityMultiplier;
}
