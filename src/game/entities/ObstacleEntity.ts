/**
 * Sky Pulse — Obstacle Entity
 */

import Matter from 'matter-js';
import {PHYSICS_CONFIG} from '../constants/PhysicsConfig';

export type ObstacleType =
  | 'static_pipe'
  | 'moving_gate'
  | 'rotating_blade'
  | 'laser_beam'
  | 'wind_zone'
  | 'gravity_zone'
  | 'speed_ring';

export interface ObstaclePair {
  id: string;
  type: ObstacleType;
  topBody: Matter.Body;
  bottomBody: Matter.Body;
  /** For moving_gate: direction and speed */
  moveDirection: 1 | -1;
  moveSpeed: number;
  /** For rotating_blade */
  rotationSpeed: number;
  /** For laser_beam: pulse state */
  laserActive: boolean;
  laserPulseInterval: number;
  /** Gap centre Y position */
  gapCentreY: number;
  gapSize: number;
  /** Passed by player? (for scoring) */
  scored: boolean;
  /** For zone effects */
  zoneEffect?: ZoneEffect;
}

export interface ZoneEffect {
  type: 'wind' | 'gravity' | 'speed';
  magnitude: number;
}

const PIPE_WIDTH = 80;

export function createObstaclePair(
  x: number,
  screenHeight: number,
  gapCentreY: number,
  gapSize: number,
  type: ObstacleType = 'static_pipe',
  score: number,
): ObstaclePair {
  const halfGap = gapSize / 2;
  const topHeight = gapCentreY - halfGap;
  const bottomHeight = screenHeight - (gapCentreY + halfGap);

  const topBody = Matter.Bodies.rectangle(
    x,
    topHeight / 2,
    PIPE_WIDTH,
    topHeight,
    {...PHYSICS_CONFIG.OBSTACLE, label: 'obstacle_top'},
  );

  const bottomBody = Matter.Bodies.rectangle(
    x,
    gapCentreY + halfGap + bottomHeight / 2,
    PIPE_WIDTH,
    bottomHeight,
    {...PHYSICS_CONFIG.OBSTACLE, label: 'obstacle_bottom'},
  );

  return {
    id: `obs_${Date.now()}_${Math.random()}`,
    type,
    topBody,
    bottomBody,
    moveDirection: 1,
    moveSpeed: type === 'moving_gate' ? 1.5 + score * 0.01 : 0,
    rotationSpeed: type === 'rotating_blade' ? 0.05 : 0,
    laserActive: type === 'laser_beam',
    laserPulseInterval: 1200,
    gapCentreY,
    gapSize,
    scored: false,
    zoneEffect: buildZoneEffect(type),
  };
}

function buildZoneEffect(type: ObstacleType): ZoneEffect | undefined {
  switch (type) {
    case 'wind_zone':
      return {type: 'wind', magnitude: 0.8};
    case 'gravity_zone':
      return {type: 'gravity', magnitude: -0.5}; // reverse gravity
    case 'speed_ring':
      return {type: 'speed', magnitude: 1.5};
    default:
      return undefined;
  }
}

export function selectObstacleType(score: number): ObstacleType {
  if (score < 11) return 'static_pipe';
  if (score < 31) return Math.random() < 0.3 ? 'moving_gate' : 'static_pipe';
  if (score < 61) {
    const r = Math.random();
    if (r < 0.4) return 'static_pipe';
    if (r < 0.65) return 'moving_gate';
    return 'rotating_blade';
  }
  if (score < 101) {
    const r = Math.random();
    if (r < 0.25) return 'static_pipe';
    if (r < 0.45) return 'moving_gate';
    if (r < 0.65) return 'rotating_blade';
    return 'laser_beam';
  }
  // 101+ — all types including zones
  const types: ObstacleType[] = [
    'static_pipe',
    'moving_gate',
    'rotating_blade',
    'laser_beam',
    'wind_zone',
    'gravity_zone',
    'speed_ring',
  ];
  return types[Math.floor(Math.random() * types.length)];
}
