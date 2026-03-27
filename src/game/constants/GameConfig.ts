/**
 * Sky Pulse — Game Configuration
 *
 * ALL values sourced from Firebase Remote Config at runtime.
 * These are the hardcoded fallbacks used before Remote Config loads.
 * Do NOT hard-code these values elsewhere in the codebase.
 */

export const GAME_CONFIG = {
  // Physics (tuned for smooth Flappy-Bird feel on ~800px screens)
  GRAVITY: 0.40,
  FLAP_IMPULSE: -7.5,
  MAX_FALL_SPEED: 9.0,

  // Obstacle
  OBSTACLE_SPEED_BASE: 3.5,
  OBSTACLE_SPEED_MAX: 7.0,
  OBSTACLE_SPAWN_INTERVAL_MS: 1800,
  GAP_SIZE_INITIAL: 220,
  GAP_SIZE_MIN: 140,

  // Hitbox
  HITBOX_FORGIVENESS: 0.85, // 85% of visual size

  // Target FPS
  TARGET_FPS: 60,
  LOW_END_FPS: 30,

  // FTUE
  FTUE_AD_GRACE_GAMES: 5, // No interstitials for first 5 games
  FTUE_NOTIFICATION_PROMPT_AFTER: 3, // Prompt after 3rd game-over
  FTUE_ATT_PROMPT_AFTER: 3, // iOS ATT after 3rd game-over

  // Interstitial ad cooldown
  INTERSTITIAL_COOLDOWN_MS: 60_000,
  INTERSTITIAL_EVERY_N_GAMES: 3,

  // Coins
  COIN_VALUE: 1,
  COINS_PER_OBSTACLE: 3,

  // Gems
  GEM_PASSIVE_EARN_RATE: 1, // 1 gem per game if score > 10

  // Score milestones for haptic/sound feedback
  SCORE_MILESTONES: [10, 25, 50, 100, 150, 200],

  // Difficulty thresholds
  DIFFICULTY_TIERS: [
    {minScore: 0, maxScore: 10, gapSize: 220, speedMultiplier: 1.0},
    {minScore: 11, maxScore: 30, gapSize: 200, speedMultiplier: 1.1},
    {minScore: 31, maxScore: 60, gapSize: 180, speedMultiplier: 1.25},
    {minScore: 61, maxScore: 100, gapSize: 160, speedMultiplier: 1.4},
    {minScore: 101, maxScore: Infinity, gapSize: 140, speedMultiplier: 1.6},
  ],
} as const;

export type GameConfig = typeof GAME_CONFIG;

export type DifficultyLevel = 'easy' | 'normal' | 'hard';

export const DIFFICULTY_PRESETS: Record<
  DifficultyLevel,
  {
    speedMultiplier: number;
    gapMultiplier: number;
    spawnMultiplier: number;
    gravityMultiplier: number;
  }
> = {
  easy: {speedMultiplier: 0.7, gapMultiplier: 1.3, spawnMultiplier: 1.35, gravityMultiplier: 0.85},
  normal: {speedMultiplier: 1.0, gapMultiplier: 1.0, spawnMultiplier: 1.0, gravityMultiplier: 1.0},
  hard: {speedMultiplier: 1.35, gapMultiplier: 0.8, spawnMultiplier: 0.8, gravityMultiplier: 1.15},
};
