/**
 * Sky Pulse — Render System
 *
 * Converts matter-js body positions to React Native layout coordinates.
 * react-native-game-engine drives the actual rendering via component trees.
 */

import type {PlayerEntity} from '../entities/PlayerEntity';
import type {ObstaclePair} from '../entities/ObstacleEntity';
import type {CoinEntity} from '../entities/CoinEntity';

export interface RenderSnapshot {
  bird: BirdRenderData;
  obstacles: ObstacleRenderData[];
  coins: CoinRenderData[];
  timestamp: number;
}

export interface BirdRenderData {
  x: number;
  y: number;
  angle: number;
  frame: number;
  skinId: string;
  alive: boolean;
  isGhost: boolean;
}

export interface ObstacleRenderData {
  id: string;
  type: string;
  topX: number;
  topY: number;
  topWidth: number;
  topHeight: number;
  bottomX: number;
  bottomY: number;
  bottomWidth: number;
  bottomHeight: number;
  laserActive: boolean;
}

export interface CoinRenderData {
  id: string;
  x: number;
  y: number;
  type: string;
  collected: boolean;
  animFrame: number;
}

export function buildRenderSnapshot(
  player: PlayerEntity,
  obstacles: ObstaclePair[],
  coins: CoinEntity[],
): RenderSnapshot {
  return {
    bird: {
      x: player.body.position.x,
      y: player.body.position.y,
      angle: player.body.angle,
      frame: player.frame,
      skinId: player.skinId,
      alive: player.alive,
      isGhost: player.isGhost,
    },
    obstacles: obstacles.map(obs => ({
      id: obs.id,
      type: obs.type,
      topX: obs.topBody.position.x,
      topY: obs.topBody.position.y,
      topWidth: (obs.topBody.bounds.max.x - obs.topBody.bounds.min.x),
      topHeight: (obs.topBody.bounds.max.y - obs.topBody.bounds.min.y),
      bottomX: obs.bottomBody.position.x,
      bottomY: obs.bottomBody.position.y,
      bottomWidth: (obs.bottomBody.bounds.max.x - obs.bottomBody.bounds.min.x),
      bottomHeight: (obs.bottomBody.bounds.max.y - obs.bottomBody.bounds.min.y),
      laserActive: obs.laserActive,
    })),
    coins: coins.map(coin => ({
      id: coin.id,
      x: coin.body.position.x,
      y: coin.body.position.y,
      type: coin.type,
      collected: coin.collected,
      animFrame: coin.animFrame,
    })),
    timestamp: Date.now(),
  };
}
