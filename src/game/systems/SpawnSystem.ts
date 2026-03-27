/**
 * Sky Pulse — Spawn System
 *
 * Manages spawning of obstacles, coins, and gravity zones.
 */

import {
  createObstaclePair,
  selectObstacleType,
  type ObstaclePair,
} from '../entities/ObstacleEntity';
import {createCoinEntity, generateCoinArc, type CoinEntity} from '../entities/CoinEntity';
import {
  createGravityZoneEntity,
  checkGravityZones,
  type GravityZoneEntity,
  type GravityZoneType,
} from '../entities/GravityZoneEntity';
import {getCurrentGapSize, getSpawnInterval} from './DifficultySystem';
import {addBodiesToWorld, type PhysicsWorld} from '../engine/PhysicsSystem';

// Chance of gravity zone appearing (10%)
const GRAVITY_ZONE_CHANCE = 0.1;
// Minimum score to start spawning gravity zones
const GRAVITY_ZONE_MIN_SCORE = 15;

export interface SpawnState {
  lastSpawnTime: number;
  lastGravityZoneTime: number;
  obstacles: ObstaclePair[];
  coins: CoinEntity[];
  gravityZones: GravityZoneEntity[];
}

export function createSpawnState(): SpawnState {
  return {
    lastSpawnTime: 0,
    lastGravityZoneTime: 0,
    obstacles: [],
    coins: [],
    gravityZones: [],
  };
}

/**
 * Get current gravity override based on player position in zones
 */
export function getCurrentGravityOverride(
  playerX: number,
  playerY: number,
  zones: GravityZoneEntity[],
): number | null {
  return checkGravityZones(playerX, playerY, zones);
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
  const obstacle = createObstaclePair(spawnX, screenHeight, gapCentreY, gapSize, type, score);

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

  // Try to spawn gravity zone
  let newZones = state.gravityZones;
  if (score >= GRAVITY_ZONE_MIN_SCORE && Math.random() < GRAVITY_ZONE_CHANCE) {
    const zoneType = selectGravityZoneType(score);
    const zoneX = spawnX + 75; // Center in gap
    const zoneY = gapCentreY;
    const zone = createGravityZoneEntity(zoneX, zoneY, zoneType);
    addBodiesToWorld(physicsWorld, [zone.body]);
    newZones = [...state.gravityZones, zone];
  }

  return {
    lastSpawnTime: now,
    lastGravityZoneTime:
      newZones.length > state.gravityZones.length ? now : state.lastGravityZoneTime,
    obstacles: [...state.obstacles, obstacle],
    coins: [...state.coins, ...newCoins],
    gravityZones: newZones,
  };
}

/**
 * Select a gravity zone type based on score/difficulty
 */
function selectGravityZoneType(score: number): GravityZoneType {
  const rand = Math.random();
  // At lower scores, mostly low/high gravity (easier)
  // As score increases, more anti-gravity zones
  if (score < 30) {
    return rand < 0.5 ? 'low' : 'high';
  } else if (score < 60) {
    if (rand < 0.4) return 'low';
    if (rand < 0.8) return 'high';
    return 'up';
  } else {
    // Higher difficulty - more variety
    if (rand < 0.3) return 'low';
    if (rand < 0.6) return 'high';
    return 'up';
  }
}

export function cleanupOffScreen(state: SpawnState, physicsWorld: PhysicsWorld): SpawnState {
  const deadObstacles = state.obstacles.filter(obs => obs.topBody.position.x < -200);
  const deadCoins = state.coins.filter(c => c.body.position.x < -50 || c.collected);
  const deadZones = state.gravityZones.filter(zone => zone.body.position.x < -200);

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

  if (deadZones.length > 0) {
    const {removeBodiesFromWorld} = require('../engine/PhysicsSystem');
    for (const zone of deadZones) {
      removeBodiesFromWorld(physicsWorld, [zone.body]);
    }
  }

  return {
    ...state,
    obstacles: state.obstacles.filter(obs => obs.topBody.position.x >= -200),
    coins: state.coins.filter(c => c.body.position.x >= -50 && !c.collected),
    gravityZones: state.gravityZones.filter(zone => zone.body.position.x >= -200),
  };
}
