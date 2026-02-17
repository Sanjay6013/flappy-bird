/**
 * Sky Pulse — Player Entity
 *
 * Represents the bird. Managed by matter-js for physics.
 */

import Matter from 'matter-js';
import {PHYSICS_CONFIG} from '../constants/PhysicsConfig';
import {getRemoteNumber} from '@/config/remoteConfig';

export interface PlayerEntity {
  body: Matter.Body;
  /** Current animation frame index */
  frame: number;
  /** Is the bird alive? */
  alive: boolean;
  /** Visual skin ID */
  skinId: string;
  /** Ghost run frame capture buffer */
  ghostFrames: GhostFrame[];
  /** Is this a ghost replay (not the real player)? */
  isGhost: boolean;
}

export interface GhostFrame {
  x: number;
  y: number;
  angle: number;
  timestamp: number;
}

const BIRD_WIDTH = 48;
const BIRD_HEIGHT = 36;

export function createPlayerEntity(
  x: number,
  y: number,
  skinId: string,
  isGhost = false,
): PlayerEntity {
  const body = Matter.Bodies.rectangle(
    x,
    y,
    BIRD_WIDTH * getRemoteNumber('hitbox_forgiveness', 0.85),
    BIRD_HEIGHT * getRemoteNumber('hitbox_forgiveness', 0.85),
    {
      ...PHYSICS_CONFIG.BIRD,
      label: isGhost ? 'ghost' : 'player',
    },
  );

  return {
    body,
    frame: 0,
    alive: true,
    skinId,
    ghostFrames: [],
    isGhost,
  };
}

export function applyFlapImpulse(entity: PlayerEntity): void {
  const flapImpulse = getRemoteNumber('flap_impulse', -12.5);
  Matter.Body.setVelocity(entity.body, {
    x: entity.body.velocity.x,
    y: flapImpulse,
  });
}

export function capFallSpeed(entity: PlayerEntity): void {
  const maxFallSpeed = getRemoteNumber('max_fall_speed', 14.0);
  if (entity.body.velocity.y > maxFallSpeed) {
    Matter.Body.setVelocity(entity.body, {
      x: entity.body.velocity.x,
      y: maxFallSpeed,
    });
  }
}

export function recordGhostFrame(entity: PlayerEntity): void {
  if (!entity.isGhost) {
    entity.ghostFrames.push({
      x: entity.body.position.x,
      y: entity.body.position.y,
      angle: entity.body.angle,
      timestamp: Date.now(),
    });
    // Keep max 30 seconds at 60fps = 1800 frames
    if (entity.ghostFrames.length > 1800) {
      entity.ghostFrames.shift();
    }
  }
}
