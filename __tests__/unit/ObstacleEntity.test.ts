/**
 * Sky Pulse — ObstacleEntity unit tests
 *
 * Covers: obstacle pair creation, type selection by score tier,
 * zone effects, scoring flag, moving gate speed
 */

import {
  createObstaclePair,
  selectObstacleType,
  type ObstacleType,
} from '../../src/game/entities/ObstacleEntity';

const SCREEN_H = 800;
const GAP_SIZE = 200;
const GAP_CENTRE_Y = 400;
const SPAWN_X = 490;

describe('createObstaclePair', () => {
  it('creates an obstacle pair with top and bottom bodies', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.topBody).toBeDefined();
    expect(obs.bottomBody).toBeDefined();
  });

  it('stores gap size and centre y', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.gapSize).toBe(GAP_SIZE);
    expect(obs.gapCentreY).toBe(GAP_CENTRE_Y);
  });

  it('starts with scored=false', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.scored).toBe(false);
  });

  it('top body label is obstacle_top', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.topBody.label).toBe('obstacle_top');
  });

  it('bottom body label is obstacle_bottom', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.bottomBody.label).toBe('obstacle_bottom');
  });

  it('has a unique id string', () => {
    const obs1 = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    const obs2 = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs1.id).not.toBe(obs2.id);
  });

  it('static_pipe has zero move speed', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.moveSpeed).toBe(0);
  });

  it('moving_gate has non-zero move speed', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'moving_gate', 0);
    expect(obs.moveSpeed).toBeGreaterThan(0);
  });

  it('moving_gate speed increases with score', () => {
    const low = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'moving_gate', 0);
    const high = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'moving_gate', 50);
    expect(high.moveSpeed).toBeGreaterThan(low.moveSpeed);
  });

  it('laser_beam starts as laser active', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'laser_beam', 0);
    expect(obs.laserActive).toBe(true);
  });

  it('static_pipe laser is inactive', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.laserActive).toBe(false);
  });

  it('rotating_blade has non-zero rotation speed', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'rotating_blade', 0);
    expect(obs.rotationSpeed).toBeGreaterThan(0);
  });
});

describe('zone effects', () => {
  it('wind_zone has wind zone effect', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'wind_zone', 0);
    expect(obs.zoneEffect).toBeDefined();
    expect(obs.zoneEffect!.type).toBe('wind');
    expect(obs.zoneEffect!.magnitude).toBeGreaterThan(0);
  });

  it('gravity_zone has gravity zone effect with negative magnitude (reverse)', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'gravity_zone', 0);
    expect(obs.zoneEffect).toBeDefined();
    expect(obs.zoneEffect!.type).toBe('gravity');
    expect(obs.zoneEffect!.magnitude).toBeLessThan(0);
  });

  it('speed_ring has speed zone effect', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'speed_ring', 0);
    expect(obs.zoneEffect).toBeDefined();
    expect(obs.zoneEffect!.type).toBe('speed');
    expect(obs.zoneEffect!.magnitude).toBeGreaterThan(1);
  });

  it('static_pipe has no zone effect', () => {
    const obs = createObstaclePair(SPAWN_X, SCREEN_H, GAP_CENTRE_Y, GAP_SIZE, 'static_pipe', 0);
    expect(obs.zoneEffect).toBeUndefined();
  });
});

describe('selectObstacleType', () => {
  it('returns static_pipe for score < 11', () => {
    for (let score = 0; score <= 10; score++) {
      expect(selectObstacleType(score)).toBe('static_pipe');
    }
  });

  it('returns only static_pipe or moving_gate for score 11–30', () => {
    const allowed: ObstacleType[] = ['static_pipe', 'moving_gate'];
    for (let i = 0; i < 50; i++) {
      const type = selectObstacleType(20);
      expect(allowed).toContain(type);
    }
  });

  it('includes rotating_blade options at score 31–60', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(selectObstacleType(45));
    }
    expect(seen.has('rotating_blade')).toBe(true);
  });

  it('includes laser_beam options at score 61–100', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(selectObstacleType(80));
    }
    expect(seen.has('laser_beam')).toBe(true);
  });

  it('can return all 7 types at score > 100', () => {
    const allTypes: ObstacleType[] = [
      'static_pipe', 'moving_gate', 'rotating_blade', 'laser_beam',
      'wind_zone', 'gravity_zone', 'speed_ring',
    ];
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      seen.add(selectObstacleType(150));
    }
    for (const type of allTypes) {
      expect(seen.has(type)).toBe(true);
    }
  });
});
