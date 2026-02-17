/**
 * Sky Pulse — Game Loop
 *
 * Coordinates physics, scoring, spawning, and render snapshots
 * at the cadence driven by react-native-game-engine.
 */

import type {PlayerEntity} from '../entities/PlayerEntity';
import type {ObstaclePair} from '../entities/ObstacleEntity';
import type {CoinEntity} from '../entities/CoinEntity';
import {tickPhysicsFrame, type PhysicsWorld} from './PhysicsSystem';
import {recordGhostFrame} from '../entities/PlayerEntity';
import {isOutOfBounds} from './CollisionSystem';
import {buildRenderSnapshot, type RenderSnapshot} from './RenderSystem';

export interface GameLoopState {
  player: PlayerEntity;
  ghost: PlayerEntity | null;
  obstacles: ObstaclePair[];
  coins: CoinEntity[];
  score: number;
  coinsThisRun: number;
  gemsThisRun: number;
  isRunning: boolean;
  isPaused: boolean;
  frameCount: number;
  lastSpawnX: number;
  /** Current gravity zone override (null = normal) */
  gravityOverride: number | null;
  /** Current time-of-day theme */
  timeOfDay: TimeOfDay;
  physicsWorld: PhysicsWorld;
}

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night' | 'stormy';

function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  if (hour >= 20 || hour < 5) return 'night';
  return 'day';
}

export function createInitialGameLoopState(
  physicsWorld: PhysicsWorld,
  player: PlayerEntity,
): GameLoopState {
  return {
    player,
    ghost: null,
    obstacles: [],
    coins: [],
    score: 0,
    coinsThisRun: 0,
    gemsThisRun: 0,
    isRunning: false,
    isPaused: false,
    frameCount: 0,
    lastSpawnX: 0,
    gravityOverride: null,
    timeOfDay: getTimeOfDay(),
    physicsWorld,
  };
}

export function tickGameLoop(
  state: GameLoopState,
  delta: number,
  screenWidth: number,
  screenHeight: number,
  onScore: (score: number) => void,
  onDeath: () => void,
): RenderSnapshot {
  if (!state.isRunning || state.isPaused) {
    return buildRenderSnapshot(state.player, state.obstacles, state.coins);
  }

  state.frameCount++;

  // Tick physics
  tickPhysicsFrame(
    state.player,
    state.physicsWorld,
    delta,
    state.gravityOverride ?? undefined,
  );

  // Record ghost frame for current run
  recordGhostFrame(state.player);

  // Tick ghost if active
  // (Ghost positions are played back from stored frames — handled by GhostSystem)

  // Move obstacles left
  for (const obs of state.obstacles) {
    const speed = getObstacleSpeed(state.score);
    Matter_moveObstacle(obs, speed);
    // Score when player passes obstacle centre
    if (
      !obs.scored &&
      obs.topBody.position.x < state.player.body.position.x - 40
    ) {
      obs.scored = true;
      state.score++;
      onScore(state.score);
    }
  }

  // Move coins left at same speed as obstacles
  const obstacleSpeed = getObstacleSpeed(state.score);
  for (const coin of state.coins) {
    if (!coin.collected) {
      // Coins share obstacle scroll speed
      moveCoin(coin, obstacleSpeed);
    }
  }

  // Remove off-screen obstacles/coins
  state.obstacles = state.obstacles.filter(obs => obs.topBody.position.x > -100);
  state.coins = state.coins.filter(c => c.body.position.x > -50);

  // Out-of-bounds kill
  if (isOutOfBounds(state.player, screenHeight, screenWidth)) {
    state.isRunning = false;
    onDeath();
  }

  return buildRenderSnapshot(state.player, state.obstacles, state.coins);
}

function getObstacleSpeed(score: number): number {
  if (score < 11) return 3.5;
  if (score < 31) return 3.5 * 1.1;
  if (score < 61) return 3.5 * 1.25;
  if (score < 101) return 3.5 * 1.4;
  return Math.min(3.5 * 1.6, 7.0);
}

// Inline matter-js body move helpers (avoid circular imports)
import Matter from 'matter-js';
import type {CoinEntity} from '../entities/CoinEntity';

function Matter_moveObstacle(obs: ObstaclePair, speed: number): void {
  Matter.Body.setPosition(obs.topBody, {
    x: obs.topBody.position.x - speed,
    y: obs.topBody.position.y,
  });
  Matter.Body.setPosition(obs.bottomBody, {
    x: obs.bottomBody.position.x - speed,
    y: obs.bottomBody.position.y,
  });
}

function moveCoin(coin: CoinEntity, speed: number): void {
  Matter.Body.setPosition(coin.body, {
    x: coin.body.position.x - speed,
    y: coin.body.position.y,
  });
}
