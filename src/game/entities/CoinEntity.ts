/**
 * Sky Pulse — Coin Entity
 */

import Matter from 'matter-js';
import {PHYSICS_CONFIG} from '../constants/PhysicsConfig';

export type CoinType = 'gold' | 'gem';

export interface CoinEntity {
  id: string;
  body: Matter.Body;
  type: CoinType;
  collected: boolean;
  /** Animation frame for sparkle */
  animFrame: number;
}

const COIN_RADIUS = 12;
const GEM_RADIUS = 14;

export function createCoinEntity(
  x: number,
  y: number,
  type: CoinType = 'gold',
): CoinEntity {
  const radius = type === 'gem' ? GEM_RADIUS : COIN_RADIUS;
  const body = Matter.Bodies.circle(x, y, radius, {
    ...PHYSICS_CONFIG.COIN,
    label: `coin_${type}`,
  });

  return {
    id: `coin_${Date.now()}_${Math.random()}`,
    body,
    type,
    collected: false,
    animFrame: 0,
  };
}

/**
 * Generate an arc pattern of coins between two obstacle pairs.
 * Returns array of {x, y} positions.
 */
export function generateCoinArc(
  startX: number,
  endX: number,
  gapCentreY: number,
  count: number = 5,
): Array<{x: number; y: number}> {
  const positions: Array<{x: number; y: number}> = [];
  const step = (endX - startX) / (count + 1);

  for (let i = 1; i <= count; i++) {
    const x = startX + step * i;
    // Gentle arc: sine wave
    const progress = i / (count + 1); // 0..1
    const arc = Math.sin(progress * Math.PI) * 30; // ±30px arc
    positions.push({x, y: gapCentreY - arc});
  }

  return positions;
}
