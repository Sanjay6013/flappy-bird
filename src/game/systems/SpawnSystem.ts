/**
 * Sky Pulse — Spawn System
 *
 * Manages spawning of obstacles and coins.
 */

import {
  createObstaclePair,
  selectObstacleType,
  type ObstaclePair,
} from '../entities/ObstacleEntity';
import {
  createCoinEntity,
  generateCoinArc,
  type CoinEntity,
} from '../entities/CoinEntity';
import {getCurrentGapSize, getSpawnInterval} from './DifficultySystem';
import {addBodiesToWorld, type PhysicsWorld} from '../engine/PhysicsSystem';

export interface SpawnState {
  lastSpawnTime: number;
  obstacles: ObstaclePair[];
  coins: CoinEntity[];
}

export function createSpawnState(): SpawnState {
  return {
    lastSpawnTime: 0,
    obstacles: [],
    coins: [],
  };
}

export function trySpawn(
  state: SpawnState,
  now: number,
  score: number,
  screenWidth: number,
  screenHeight: number,
  physicsWorld: PhysicsWorld,
): SpawnState {
  const interval = getSpawnInterval(score);
  if (now - state.lastSpawnTime < interval) return state;

  const gapSize = getCurrentGapSize(score);
  // Randomize gap centre Y — keep 20% padding from top/bottom
  const minGapY = screenHeight * 0.2 + gapSize / 2;
  const maxGapY = screenHeight * 0.8 - gapSize / 2;
  const gapCentreY = minGapY + Math.random() * (maxGapY - minGapY);
  const type = selectObstacleType(score);

  const spawnX = screenWidth + 100;
  const obstacle = createObstaclePair(
    spawnX,
    screenHeight,
    gapCentreY,
    gapSize,
    type,
    score,
  );

  // Add physics bodies
  addBodiesToWorld(physicsWorld, [obstacle.topBody, obstacle.bottomBody]);

  // Spawn coins in the gap between previous and current obstacle
  const newCoins: CoinEntity[] = [];
  if (state.obstacles.length > 0 && Math.random() < 0.8) {
    const prevObs = state.obstacles[state.obstacles.length - 1];
    const prevX = prevObs.topBody.position.x + 80;
    const coinPositions = generateCoinArc(prevX, spawnX - 80, gapCentreY, 5);
    for (const pos of coinPositions) {
      const coin = createCoinEntity(pos.x, pos.y, 'gold');
      addBodiesToWorld(physicsWorld, [coin.body]);
      newCoins.push(coin);
    }
  }

  // Rare gem spawn
  if (Math.random() < 0.05) {
    const gemX = spawnX + (Math.random() * 60 - 30);
    const gem = createCoinEntity(gemX, gapCentreY, 'gem');
    addBodiesToWorld(physicsWorld, [gem.body]);
    newCoins.push(gem);
  }

  return {
    lastSpawnTime: now,
    obstacles: [...state.obstacles, obstacle],
    coins: [...state.coins, ...newCoins],
  };
}

export function cleanupOffScreen(
  state: SpawnState,
  physicsWorld: PhysicsWorld,
): SpawnState {
  const deadObstacles = state.obstacles.filter(
    obs => obs.topBody.position.x < -200,
  );
  const deadCoins = state.coins.filter(c => c.body.position.x < -50 || c.collected);

  if (deadObstacles.length > 0) {
    const {removeBodiesFromWorld} = require('../engine/PhysicsSystem');
    for (const obs of deadObstacles) {
      removeBodiesFromWorld(physicsWorld, [obs.topBody, obs.bottomBody]);
    }
  }

  if (deadCoins.length > 0) {
    const {removeBodiesFromWorld} = require('../engine/PhysicsSystem');
    for (const coin of deadCoins) {
      removeBodiesFromWorld(physicsWorld, [coin.body]);
    }
  }

  return {
    ...state,
    obstacles: state.obstacles.filter(obs => obs.topBody.position.x >= -200),
    coins: state.coins.filter(c => c.body.position.x >= -50 && !c.collected),
  };
}
