/**
 * Sky Pulse — PlayerEntity unit tests
 *
 * Covers: body creation, hitbox forgiveness, flap impulse, fall speed cap,
 * ghost frame recording, ring buffer limit, ghost vs real player
 */

// Mock Remote Config — return fallbacks
jest.mock('../../src/config/remoteConfig', () => ({
  getRemoteNumber: (_key: string, fallback: number) => fallback,
  getRemoteString: (_key: string, fallback: string) => fallback,
  getRemoteBool: (_key: string, fallback: boolean) => fallback,
}));

import {
  createPlayerEntity,
  applyFlapImpulse,
  capFallSpeed,
  recordGhostFrame,
} from '../../src/game/entities/PlayerEntity';
import {GAME_CONFIG} from '../../src/game/constants/GameConfig';

describe('createPlayerEntity', () => {
  it('creates entity with correct defaults', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    expect(entity.alive).toBe(true);
    expect(entity.skinId).toBe('default');
    expect(entity.isGhost).toBe(false);
    expect(entity.frame).toBe(0);
    expect(entity.ghostFrames).toHaveLength(0);
  });

  it('creates body at correct position', () => {
    const entity = createPlayerEntity(150, 400, 'default');
    expect(entity.body.position.x).toBeCloseTo(150, 0);
    expect(entity.body.position.y).toBeCloseTo(400, 0);
  });

  it('applies hitbox forgiveness to body dimensions', () => {
    // HITBOX_FORGIVENESS = 0.85, BIRD_WIDTH=48, BIRD_HEIGHT=36
    // Expected body bounds width ≈ 48 * 0.85 = 40.8
    const entity = createPlayerEntity(100, 300, 'default');
    const bounds = entity.body.bounds;
    const bodyWidth = bounds.max.x - bounds.min.x;
    const bodyHeight = bounds.max.y - bounds.min.y;
    expect(bodyWidth).toBeCloseTo(48 * GAME_CONFIG.HITBOX_FORGIVENESS, 0);
    expect(bodyHeight).toBeCloseTo(36 * GAME_CONFIG.HITBOX_FORGIVENESS, 0);
  });

  it('labels real player body as "player"', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    expect(entity.body.label).toBe('player');
  });

  it('labels ghost player body as "ghost"', () => {
    const entity = createPlayerEntity(100, 300, 'default', true);
    expect(entity.body.label).toBe('ghost');
    expect(entity.isGhost).toBe(true);
  });

  it('uses custom skin id', () => {
    const entity = createPlayerEntity(100, 300, 'neon');
    expect(entity.skinId).toBe('neon');
  });
});

describe('applyFlapImpulse', () => {
  it('sets vertical velocity to flap impulse value', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    applyFlapImpulse(entity);
    expect(entity.body.velocity.y).toBeCloseTo(GAME_CONFIG.FLAP_IMPULSE, 1);
  });

  it('applies correct negative (upward) impulse', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    applyFlapImpulse(entity);
    expect(entity.body.velocity.y).toBeLessThan(0);
  });

  it('multiple flaps reset velocity each time', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    applyFlapImpulse(entity);
    applyFlapImpulse(entity);
    // Should still be at flap impulse, not accumulated
    expect(entity.body.velocity.y).toBeCloseTo(GAME_CONFIG.FLAP_IMPULSE, 1);
  });
});

describe('capFallSpeed', () => {
  it('does not change velocity when below max fall speed', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    // Set a moderate downward velocity
    entity.body.velocity.y = 5.0;
    capFallSpeed(entity);
    expect(entity.body.velocity.y).toBe(5.0);
  });

  it('caps velocity at max fall speed when exceeded', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    // Set velocity beyond max
    const {Body} = require('matter-js');
    Body.setVelocity(entity.body, {x: 0, y: 20.0});
    capFallSpeed(entity);
    expect(entity.body.velocity.y).toBeCloseTo(GAME_CONFIG.MAX_FALL_SPEED, 1);
  });

  it('does not cap upward velocity', () => {
    const entity = createPlayerEntity(100, 300, 'default');
    const {Body} = require('matter-js');
    Body.setVelocity(entity.body, {x: 0, y: -15.0});
    capFallSpeed(entity);
    expect(entity.body.velocity.y).toBe(-15.0);
  });
});

describe('recordGhostFrame', () => {
  it('records frame for real player (not ghost)', () => {
    const entity = createPlayerEntity(100, 300, 'default', false);
    recordGhostFrame(entity);
    expect(entity.ghostFrames).toHaveLength(1);
  });

  it('does not record frame for ghost entity', () => {
    const entity = createPlayerEntity(100, 300, 'default', true);
    recordGhostFrame(entity);
    expect(entity.ghostFrames).toHaveLength(0);
  });

  it('recorded frame contains position and timestamp', () => {
    const entity = createPlayerEntity(150, 350, 'default', false);
    const before = Date.now();
    recordGhostFrame(entity);
    const after = Date.now();

    const frame = entity.ghostFrames[0];
    expect(frame.x).toBeCloseTo(150, 0);
    expect(frame.y).toBeCloseTo(350, 0);
    expect(frame.timestamp).toBeGreaterThanOrEqual(before);
    expect(frame.timestamp).toBeLessThanOrEqual(after);
  });

  it('caps ghost frame buffer at 1800 frames (30s @ 60fps)', () => {
    const entity = createPlayerEntity(100, 300, 'default', false);
    for (let i = 0; i < 1810; i++) {
      recordGhostFrame(entity);
    }
    expect(entity.ghostFrames).toHaveLength(1800);
  });

  it('accumulates frames up to 1800', () => {
    const entity = createPlayerEntity(100, 300, 'default', false);
    for (let i = 0; i < 10; i++) {
      recordGhostFrame(entity);
    }
    expect(entity.ghostFrames).toHaveLength(10);
  });
});
