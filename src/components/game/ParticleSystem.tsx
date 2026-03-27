/**
 * Sky Pulse — Particle System
 *
 * Lightweight CSS-style particle effects for coin collection,
 * death explosions, and milestone celebrations.
 */

import React, {useEffect, useRef, memo} from 'react';
import {View, StyleSheet, Animated} from 'react-native';

export type ParticleEffect = 'coin_collect' | 'death' | 'milestone' | 'flap';

interface Particle {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  color: string;
}

interface ParticleSystemProps {
  effects: Array<{
    id: string;
    type: ParticleEffect;
    x: number;
    y: number;
  }>;
}

const PARTICLE_COLORS: Record<ParticleEffect, string[]> = {
  coin_collect: ['#FFD700', '#FFC107', '#FF8C00'],
  death: ['#FF6B6B', '#FF4444', '#CC0000', '#FF8C00'],
  milestone: ['#FFD700', '#FF6B6B', '#4CAF50', '#2196F3', '#9C27B0'],
  flap: ['#87CEEB', '#B8E0FF', 'white'],
};

const PARTICLE_COUNT: Record<ParticleEffect, number> = {
  coin_collect: 6,
  death: 12,
  milestone: 20,
  flap: 4,
};

function spawnParticles(type: ParticleEffect, x: number, y: number): Particle[] {
  const count = PARTICLE_COUNT[type];
  const colors = PARTICLE_COLORS[type];
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const velocity = 30 + Math.random() * 40;
    const targetX = x + Math.cos(angle) * velocity;
    const targetY = y + Math.sin(angle) * velocity;

    const p: Particle = {
      id: i,
      x: new Animated.Value(x),
      y: new Animated.Value(y),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(1),
      color: colors[i % colors.length],
    };
    particles.push(p);

    Animated.parallel([
      Animated.timing(p.x, {toValue: targetX, duration: 500, useNativeDriver: true}),
      Animated.timing(p.y, {toValue: targetY, duration: 500, useNativeDriver: true}),
      Animated.timing(p.opacity, {toValue: 0, duration: 500, useNativeDriver: true}),
      Animated.timing(p.scale, {toValue: 0, duration: 500, useNativeDriver: true}),
    ]).start();
  }

  return particles;
}

/** Renders a single already-spawned particle */
const ParticleView = memo<{p: Particle; effectId: string}>(({p}) => (
  <Animated.View
    style={{
      position: 'absolute',
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: p.color,
      opacity: p.opacity,
      transform: [{translateX: p.x}, {translateY: p.y}, {scale: p.scale}],
    }}
  />
));

export const ParticleSystem = memo<ParticleSystemProps>(({effects}) => {
  // Track which effect IDs we've already spawned so we never re-create them
  const spawnedRef = useRef<Set<string>>(new Set());
  const particlesRef = useRef<Array<{effectId: string; particles: Particle[]}>>([]);
  const [, forceUpdate] = React.useState(0);

  useEffect(() => {
    let dirty = false;
    for (const effect of effects) {
      if (!spawnedRef.current.has(effect.id)) {
        spawnedRef.current.add(effect.id);
        const spawned = spawnParticles(effect.type, effect.x, effect.y);
        particlesRef.current.push({effectId: effect.id, particles: spawned});
        dirty = true;

        // Auto-remove after animation completes
        setTimeout(() => {
          particlesRef.current = particlesRef.current.filter(p => p.effectId !== effect.id);
          spawnedRef.current.delete(effect.id);
        }, 600);
      }
    }
    if (dirty) forceUpdate(n => n + 1);
  }, [effects]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particlesRef.current.flatMap(group =>
        group.particles.map((p, i) => (
          <ParticleView key={`${group.effectId}_${i}`} p={p} effectId={group.effectId} />
        )),
      )}
    </View>
  );
});
