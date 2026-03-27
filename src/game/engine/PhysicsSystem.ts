/**
 * Sky Pulse — Physics System
 *
 * Wraps matter-js engine. Called once per game tick.
 */

import Matter from 'matter-js';
import {PHYSICS_CONFIG} from '../constants/PhysicsConfig';
import {GAME_CONFIG} from '../constants/GameConfig';
import {getRemoteNumber} from '@/config/remoteConfig';
import type {PlayerEntity} from '../entities/PlayerEntity';
import {applyFlapImpulse, capFallSpeed} from '../entities/PlayerEntity';

export interface PhysicsWorld {
  engine: Matter.Engine;
  world: Matter.World;
  runner: Matter.Runner;
}

export function createPhysicsWorld(): PhysicsWorld {
  const engine = Matter.Engine.create(PHYSICS_CONFIG.ENGINE as Matter.IEngineDefinition);
  const world = engine.world;
  const runner = Matter.Runner.create();

  // Disable built-in gravity — we apply it manually per-frame for control
  engine.gravity.y = 0;

  return {engine, world, runner};
}

export function applyCustomGravity(playerEntity: PlayerEntity, gravityOverride?: number): void {
  if (!playerEntity.alive) return;

  const gravity = gravityOverride ?? getRemoteNumber('gravity', GAME_CONFIG.GRAVITY);
  const body = playerEntity.body;
  Matter.Body.applyForce(body, body.position, {x: 0, y: gravity * body.mass * 0.001});
}

export function stepPhysics(world: PhysicsWorld, delta: number): void {
  Matter.Engine.update(world.engine, delta);
}

export function addBodiesToWorld(world: PhysicsWorld, bodies: Matter.Body[]): void {
  Matter.Composite.add(world.world, bodies);
}

export function removeBodiesFromWorld(world: PhysicsWorld, bodies: Matter.Body[]): void {
  for (const body of bodies) {
    Matter.Composite.remove(world.world, body);
  }
}

export function registerCollisionHandler(
  world: PhysicsWorld,
  onCollision: (pairs: any[]) => void,
): void {
  Matter.Events.on(world.engine, 'collisionStart', event => {
    onCollision(event.pairs);
  });
}

export function handleFlap(playerEntity: PlayerEntity, flapOverride?: number): void {
  if (!playerEntity.alive) return;
  applyFlapImpulse(playerEntity, flapOverride);
}

export function tickPhysicsFrame(
  playerEntity: PlayerEntity,
  world: PhysicsWorld,
  delta: number,
  gravityOverride?: number,
  maxFallSpeedOverride?: number,
): void {
  if (!playerEntity.alive) return;

  applyCustomGravity(playerEntity, gravityOverride);
  capFallSpeed(playerEntity, maxFallSpeedOverride);
  stepPhysics(world, delta);

  // Tilt bird body to match velocity (scale factor 0.06 for visual responsiveness)
  const vel = playerEntity.body.velocity;
  const angle = Math.max(-0.4, Math.min(0.6, vel.y * 0.06));
  Matter.Body.setAngle(playerEntity.body, angle);
}
