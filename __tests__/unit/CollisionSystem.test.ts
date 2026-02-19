/**
 * Sky Pulse — CollisionSystem unit tests
 *
 * Uses plain object body mocks — no real matter-js needed.
 * Covers: obstacle kills player, coin collection, boundaries, dead player skip
 */

import {
  processCollisions,
  isOutOfBounds,
  type CollisionResult,
} from '../../src/game/engine/CollisionSystem';
import type {PlayerEntity} from '../../src/game/entities/PlayerEntity';
import type {CoinEntity} from '../../src/game/entities/CoinEntity';
import type {ICollisionPair} from 'matter-js';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeBody(label: string, x = 100, y = 100) {
  return {label, position: {x, y}, velocity: {x: 0, y: 0}} as unknown as Matter.Body;
}

function makePlayer(alive = true): PlayerEntity {
  return {
    body: makeBody('player'),
    frame: 0,
    alive,
    skinId: 'default',
    ghostFrames: [],
    isGhost: false,
  };
}

function makeCoin(id: string, type: 'gold' | 'gem' = 'gold', collected = false): CoinEntity {
  return {
    id,
    body: makeBody(`coin_${type}`),
    type,
    collected,
    animFrame: 0,
  };
}

function makePair(bodyA: Matter.Body, bodyB: Matter.Body): ICollisionPair {
  return {bodyA, bodyB} as unknown as ICollisionPair;
}

// ── processCollisions ─────────────────────────────────────────────────────────

describe('processCollisions', () => {
  it('returns no death or coins when pairs are empty', () => {
    const player = makePlayer();
    const onDeath = jest.fn();
    const onCoin = jest.fn();
    const result = processCollisions([], player, [], onDeath, onCoin);
    expect(result.playerDied).toBe(false);
    expect(result.coinsCollected).toHaveLength(0);
    expect(onDeath).not.toHaveBeenCalled();
  });

  it('triggers player death when colliding with obstacle body', () => {
    const player = makePlayer();
    const obstacleBody = makeBody('obstacle_top');
    const pair = makePair(player.body, obstacleBody);

    const onDeath = jest.fn();
    const onCoin = jest.fn();
    const result = processCollisions([pair], player, [], onDeath, onCoin);

    expect(result.playerDied).toBe(true);
    expect(onDeath).toHaveBeenCalledTimes(1);
  });

  it('triggers death when player is bodyA and obstacle is bodyB', () => {
    const player = makePlayer();
    const obstacleBody = makeBody('obstacle_bottom');
    const pair = makePair(player.body, obstacleBody);

    const onDeath = jest.fn();
    const result = processCollisions([pair], player, [], onDeath, jest.fn());
    expect(result.playerDied).toBe(true);
  });

  it('triggers death when player is bodyB and obstacle is bodyA', () => {
    const player = makePlayer();
    const obstacleBody = makeBody('obstacle_top');
    const pair = makePair(obstacleBody, player.body);

    const onDeath = jest.fn();
    const result = processCollisions([pair], player, [], onDeath, jest.fn());
    expect(result.playerDied).toBe(true);
    expect(onDeath).toHaveBeenCalledTimes(1);
  });

  it('collects a coin on player-coin collision', () => {
    const player = makePlayer();
    const coin = makeCoin('coin_1');
    const pair = makePair(player.body, coin.body);

    const onCoin = jest.fn();
    const result = processCollisions([pair], player, [coin], jest.fn(), onCoin);

    expect(result.playerDied).toBe(false);
    expect(result.coinsCollected).toContain('coin_1');
    expect(coin.collected).toBe(true);
    expect(onCoin).toHaveBeenCalledWith(coin);
  });

  it('does not collect an already-collected coin', () => {
    const player = makePlayer();
    const coin = makeCoin('coin_1', 'gold', true); // already collected
    const pair = makePair(player.body, coin.body);

    const onCoin = jest.fn();
    const result = processCollisions([pair], player, [coin], jest.fn(), onCoin);

    expect(result.coinsCollected).toHaveLength(0);
    expect(onCoin).not.toHaveBeenCalled();
  });

  it('skips collision if player is already dead', () => {
    const player = makePlayer(false); // alive=false
    const obstacleBody = makeBody('obstacle_top');
    const pair = makePair(player.body, obstacleBody);

    const onDeath = jest.fn();
    const result = processCollisions([pair], player, [], onDeath, jest.fn());

    expect(result.playerDied).toBe(false);
    expect(onDeath).not.toHaveBeenCalled();
  });

  it('ignores pairs that do not involve the player', () => {
    const player = makePlayer();
    const otherBodyA = makeBody('obstacle_top');
    const otherBodyB = makeBody('obstacle_bottom');
    const pair = makePair(otherBodyA, otherBodyB);

    const onDeath = jest.fn();
    const result = processCollisions([pair], player, [], onDeath, jest.fn());

    expect(result.playerDied).toBe(false);
    expect(onDeath).not.toHaveBeenCalled();
  });

  it('processes multiple pairs in one tick — obstacle + coin', () => {
    const player = makePlayer();
    const coin = makeCoin('coin_99');
    const obstacleBody = makeBody('obstacle_top');

    const pairCoin = makePair(player.body, coin.body);
    const pairObs = makePair(player.body, obstacleBody);

    const onDeath = jest.fn();
    const result = processCollisions(
      [pairCoin, pairObs],
      player,
      [coin],
      onDeath,
      jest.fn(),
    );

    expect(result.coinsCollected).toContain('coin_99');
    expect(result.playerDied).toBe(true);
  });

  it('collects gem type coins', () => {
    const player = makePlayer();
    const gem = makeCoin('gem_1', 'gem');
    const pair = makePair(player.body, gem.body);

    const result = processCollisions([pair], player, [gem], jest.fn(), jest.fn());
    expect(result.coinsCollected).toContain('gem_1');
  });
});

// ── isOutOfBounds ─────────────────────────────────────────────────────────────

describe('isOutOfBounds', () => {
  const SCREEN_H = 800;
  const SCREEN_W = 390;

  function makePlayerAt(x: number, y: number): PlayerEntity {
    const p = makePlayer();
    (p.body as any).position = {x, y};
    return p;
  }

  it('returns false for player at center', () => {
    const p = makePlayerAt(195, 400);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(false);
  });

  it('returns true when player goes above screen (y < -50)', () => {
    const p = makePlayerAt(195, -60);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(true);
  });

  it('returns true when player goes below screen (y > screenH + 50)', () => {
    const p = makePlayerAt(195, 860);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(true);
  });

  it('returns true when player exits left (x < -100)', () => {
    const p = makePlayerAt(-110, 400);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(true);
  });

  it('returns true when player exits right (x > screenW + 100)', () => {
    const p = makePlayerAt(500, 400);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(true);
  });

  it('boundary at exactly -50 y is not out of bounds', () => {
    const p = makePlayerAt(195, -50);
    expect(isOutOfBounds(p, SCREEN_H, SCREEN_W)).toBe(false);
  });
});
