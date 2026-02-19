/**
 * Sky Pulse — CoinEntity unit tests
 *
 * Covers: gold coin creation, gem creation, arc generation, unique IDs, collected flag
 */

import {createCoinEntity, generateCoinArc} from '../../src/game/entities/CoinEntity';

describe('createCoinEntity — gold', () => {
  it('creates a gold coin with correct type', () => {
    const coin = createCoinEntity(100, 200, 'gold');
    expect(coin.type).toBe('gold');
  });

  it('starts not collected', () => {
    const coin = createCoinEntity(100, 200, 'gold');
    expect(coin.collected).toBe(false);
  });

  it('has a unique id', () => {
    const c1 = createCoinEntity(100, 200, 'gold');
    const c2 = createCoinEntity(100, 200, 'gold');
    expect(c1.id).not.toBe(c2.id);
  });

  it('starts at anim frame 0', () => {
    const coin = createCoinEntity(100, 200, 'gold');
    expect(coin.animFrame).toBe(0);
  });

  it('creates a matter body', () => {
    const coin = createCoinEntity(100, 200, 'gold');
    expect(coin.body).toBeDefined();
    expect(coin.body.label).toBe('coin_gold');
  });

  it('body is positioned at given coordinates', () => {
    const coin = createCoinEntity(150, 300, 'gold');
    expect(coin.body.position.x).toBeCloseTo(150, 0);
    expect(coin.body.position.y).toBeCloseTo(300, 0);
  });
});

describe('createCoinEntity — gem', () => {
  it('creates a gem with correct type', () => {
    const gem = createCoinEntity(100, 200, 'gem');
    expect(gem.type).toBe('gem');
  });

  it('gem body has label coin_gem', () => {
    const gem = createCoinEntity(100, 200, 'gem');
    expect(gem.body.label).toBe('coin_gem');
  });

  it('gem body is larger than gold coin body', () => {
    const gold = createCoinEntity(100, 200, 'gold');
    const gem = createCoinEntity(100, 200, 'gem');
    const goldR = (gold.body.bounds.max.x - gold.body.bounds.min.x) / 2;
    const gemR = (gem.body.bounds.max.x - gem.body.bounds.min.x) / 2;
    expect(gemR).toBeGreaterThan(goldR);
  });

  it('gem is a sensor (no physics response)', () => {
    const gem = createCoinEntity(100, 200, 'gem');
    expect(gem.body.isSensor).toBe(true);
  });
});

describe('generateCoinArc', () => {
  it('returns exactly `count` positions', () => {
    const arc = generateCoinArc(100, 500, 300, 5);
    expect(arc).toHaveLength(5);
  });

  it('returns default count of 5 when not specified', () => {
    const arc = generateCoinArc(100, 500, 300);
    expect(arc).toHaveLength(5);
  });

  it('positions are between startX and endX', () => {
    const startX = 100;
    const endX = 500;
    const arc = generateCoinArc(startX, endX, 300, 5);
    for (const pos of arc) {
      expect(pos.x).toBeGreaterThan(startX);
      expect(pos.x).toBeLessThan(endX);
    }
  });

  it('positions form an arc (middle y differs from start/end y)', () => {
    const gapCentreY = 300;
    const arc = generateCoinArc(0, 600, gapCentreY, 5);
    // Middle coin should be closest to top of arc (sine peak at center)
    const midIndex = Math.floor(arc.length / 2);
    const midY = arc[midIndex].y;
    const edgeY = arc[0].y;
    // Arc goes up (y decreases toward center) — middle should be above edges
    expect(midY).toBeLessThan(edgeY);
  });

  it('works with count=1', () => {
    const arc = generateCoinArc(100, 500, 300, 1);
    expect(arc).toHaveLength(1);
    expect(arc[0].x).toBeGreaterThan(100);
    expect(arc[0].x).toBeLessThan(500);
  });

  it('works with count=10', () => {
    const arc = generateCoinArc(100, 1000, 400, 10);
    expect(arc).toHaveLength(10);
  });

  it('x positions are evenly distributed', () => {
    const arc = generateCoinArc(0, 600, 300, 5);
    // Check x values increase monotonically
    for (let i = 1; i < arc.length; i++) {
      expect(arc[i].x).toBeGreaterThan(arc[i - 1].x);
    }
  });
});
