/**
 * Sky Pulse — Physics Configuration (matter-js)
 *
 * Tuned for 60 FPS. Scaled by Remote Config at runtime.
 */

export const PHYSICS_CONFIG = {
  // matter-js engine options
  ENGINE: {
    gravity: {x: 0, y: 1}, // Y=1 → use custom gravity per body
    positionIterations: 6,
    velocityIterations: 4,
    constraintIterations: 2,
  },

  // Bird body
  BIRD: {
    frictionAir: 0.035,
    restitution: 0,
    isSensor: false,
    collisionFilter: {category: 0x0001, mask: 0x0002 | 0x0004},
  },

  // Obstacle bodies
  OBSTACLE: {
    isStatic: true,
    collisionFilter: {category: 0x0002, mask: 0x0001},
  },

  // Coin sensors (no physics response, just detection)
  COIN: {
    isSensor: true,
    isStatic: true,
    collisionFilter: {category: 0x0004, mask: 0x0001},
  },

  // Boundary walls
  BOUNDARY: {
    isStatic: true,
    collisionFilter: {category: 0x0002, mask: 0x0001},
  },
} as const;
