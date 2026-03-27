/**
 * Sky Pulse — Gravity Zone Entity
 *
 * Represents areas in the game world that modify gravity.
 * Types: 'up' (anti-gravity), 'low' (reduced gravity), 'high' (increased gravity)
 */

import Matter from 'matter-js';

export type GravityZoneType = 'up' | 'low' | 'high';

export interface GravityZoneEntity {
  id: string;
  body: Matter.Body;
  type: GravityZoneType;
  /** Multiplier applied to base gravity when in zone */
  gravityMultiplier: number;
  /** Visual indicator color */
  color: string;
}

const ZONE_WIDTH = 150;
const ZONE_HEIGHT = 200;

/**
 * Creates a gravity zone with specified properties
 */
export function createGravityZoneEntity(
  x: number,
  y: number,
  type: GravityZoneType,
): GravityZoneEntity {
  const config = getGravityZoneConfig(type);

  const body = Matter.Bodies.rectangle(x, y, ZONE_WIDTH, ZONE_HEIGHT, {
    isStatic: true,
    isSensor: true, // Player passes through, just triggers effect
    label: `gravity_zone_${type}`,
    render: {
      fillStyle: config.color + '40', // 25% opacity
    },
  });

  return {
    id: `gz_${type}_${x}_${y}`,
    body,
    type,
    gravityMultiplier: config.multiplier,
    color: config.color,
  };
}

/**
 * Get gravity zone configuration by type
 */
function getGravityZoneConfig(type: GravityZoneType): {
  multiplier: number;
  color: string;
  description: string;
} {
  switch (type) {
    case 'up':
      return {
        multiplier: -0.5, // Negative gravity - pulls upward
        color: '#9C27B0', // Purple
        description: 'Anti-Gravity',
      };
    case 'low':
      return {
        multiplier: 0.4, // Reduced gravity - floaty
        color: '#2196F3', // Blue
        description: 'Low Gravity',
      };
    case 'high':
      return {
        multiplier: 1.8, // Heavy gravity - fast fall
        color: '#FF5722', // Orange/Red
        description: 'High Gravity',
      };
    default:
      return {
        multiplier: 1.0,
        color: '#FFFFFF',
        description: 'Normal',
      };
  }
}

/**
 * Get gravity multiplier for a zone type
 */
export function getGravityMultiplier(type: GravityZoneType): number {
  return getGravityZoneConfig(type).multiplier;
}

/**
 * Check if player is inside any gravity zone
 */
export function checkGravityZones(
  playerX: number,
  playerY: number,
  zones: GravityZoneEntity[],
): number | null {
  for (const zone of zones) {
    const bounds = zone.body.bounds;
    if (
      playerX >= bounds.min.x &&
      playerX <= bounds.max.x &&
      playerY >= bounds.min.y &&
      playerY <= bounds.max.y
    ) {
      return zone.gravityMultiplier;
    }
  }
  return null;
}
