/**
 * Sky Pulse — Collision System
 */

import Matter from 'matter-js';
import type {PlayerEntity} from '../entities/PlayerEntity';
import type {CoinEntity} from '../entities/CoinEntity';

export interface CollisionResult {
  playerDied: boolean;
  coinsCollected: string[]; // coin IDs
}

export function processCollisions(
  pairs: Matter.ICollisionPair[],
  player: PlayerEntity,
  coins: CoinEntity[],
  onDeath: () => void,
  onCoinCollected: (coin: CoinEntity) => void,
): CollisionResult {
  const result: CollisionResult = {playerDied: false, coinsCollected: []};

  for (const pair of pairs) {
    const {bodyA, bodyB} = pair;

    const playerBody = player.body;
    const involvesPlayer =
      bodyA === playerBody || bodyB === playerBody;

    if (!involvesPlayer || !player.alive) continue;

    const other = bodyA === playerBody ? bodyB : bodyA;
    const label = other.label ?? '';

    if (label.startsWith('obstacle')) {
      result.playerDied = true;
      onDeath();
    } else if (label.startsWith('coin')) {
      const coin = coins.find(c => c.body === other && !c.collected);
      if (coin) {
        coin.collected = true;
        result.coinsCollected.push(coin.id);
        onCoinCollected(coin);
      }
    }
  }

  return result;
}

export function isOutOfBounds(
  playerEntity: PlayerEntity,
  screenHeight: number,
  screenWidth: number,
): boolean {
  const {x, y} = playerEntity.body.position;
  return y < -50 || y > screenHeight + 50 || x < -100 || x > screenWidth + 100;
}
