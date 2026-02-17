/**
 * Sky Pulse — Particle System
 *
 * Lightweight CSS-style particle effects for coin collection,
 * death explosions, and milestone celebrations.
 */

import React, {useEffect, useRef} from 'react';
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

function createParticles(type: ParticleEffect, x: number, y: number): Particle[] {
  const count = PARTICLE_COUNT[type];
  const colors = PARTICLE_COLORS[type];
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const velocity = 30 + Math.random() * 40;
    const targetX = x + Math.cos(angle) * velocity;
    const targetY = y + Math.sin(angle) * velocity;

    particles.push({
      id: i,
      x: new Animated.Value(x),
      y: new Animated.Value(y),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(1),
      color: colors[i % colors.length],
    });

    Animated.parallel([
      Animated.timing(particles[i].x, {toValue: targetX, duration: 500, useNativeDriver: false}),
      Animated.timing(particles[i].y, {toValue: targetY, duration: 500, useNativeDriver: false}),
      Animated.timing(particles[i].opacity, {toValue: 0, duration: 500, useNativeDriver: false}),
      Animated.timing(particles[i].scale, {toValue: 0, duration: 500, useNativeDriver: false}),
    ]).start();
  }

  return particles;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({effects}) => {
  const allParticles = effects.flatMap(effect =>
    createParticles(effect.type, effect.x, effect.y).map((p, i) => ({
      ...p,
      effectId: `${effect.id}_${i}`,
    })),
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {allParticles.map(p => (
        <Animated.View
          key={p.effectId}
          style={{
            position: 'absolute',
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: p.color,
            left: p.x,
            top: p.y,
            opacity: p.opacity,
            transform: [{scale: p.scale}],
          }}
        />
      ))}
    </View>
  );
};
