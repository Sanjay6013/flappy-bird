/**
 * Sky Pulse — Obstacle Component
 *
 * Renders a pipe pair (top + bottom) with type-specific visuals.
 * Accepts optional skin theme pipe colors.
 */

import React, {memo} from 'react';
import {View, StyleSheet, Text} from 'react-native';
import type {ObstacleRenderData} from '@/game/engine/RenderSystem';

interface ObstacleProps {
  data: ObstacleRenderData;
  pipeBody?: string;
  pipeCap?: string;
}

const DEFAULT_PIPE_BODY = '#2ECC71';
const DEFAULT_PIPE_CAP = '#27AE60';

export const Obstacle = memo<ObstacleProps>(({data, pipeBody, pipeCap}) => {
  const isLaser = data.type === 'laser_beam';
  const isRotating = data.type === 'rotating_blade'; // eslint-disable-line @typescript-eslint/no-unused-vars

  const bodyColor = isLaser ? '#FF6B6B30' : (pipeBody ?? DEFAULT_PIPE_BODY);
  const capColor = isLaser ? '#FF6B6B' : (pipeCap ?? DEFAULT_PIPE_CAP);

  return (
    <>
      {/* Top pipe */}
      <View
        style={[
          styles.pipe,
          {
            position: 'absolute',
            left: data.topX - data.topWidth / 2,
            top: 0,
            width: data.topWidth,
            height: data.topY + data.topHeight / 2,
            backgroundColor: bodyColor,
          },
        ]}>
        {/* Pipe cap */}
        <View style={[styles.cap, {backgroundColor: capColor}]} />
      </View>

      {/* Bottom pipe */}
      <View
        style={[
          styles.pipe,
          {
            position: 'absolute',
            left: data.bottomX - data.bottomWidth / 2,
            top: data.bottomY - data.bottomHeight / 2,
            width: data.bottomWidth,
            height: data.bottomHeight + 200,
            backgroundColor: bodyColor,
          },
        ]}>
        <View style={[styles.capBottom, {backgroundColor: capColor}]} />
      </View>

      {/* Laser beam in gap */}
      {isLaser && data.laserActive && (
        <View
          style={[
            styles.laser,
            {
              position: 'absolute',
              left: data.topX - data.topWidth / 2,
              top: data.topY + data.topHeight / 2,
              width: data.topWidth,
              height: data.bottomY - data.topHeight / 2 - (data.topY + data.topHeight / 2),
            },
          ]}>
          <Text style={styles.laserBeam}>⚡</Text>
        </View>
      )}
    </>
  );
});

const styles = StyleSheet.create({
  pipe: {
    borderRadius: 4,
    overflow: 'hidden',
  },
  cap: {
    position: 'absolute',
    bottom: 0,
    left: -6,
    right: -6,
    height: 20,
    borderRadius: 4,
  },
  capBottom: {
    position: 'absolute',
    top: 0,
    left: -6,
    right: -6,
    height: 20,
    borderRadius: 4,
  },
  laser: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  laserBeam: {
    fontSize: 24,
  },
});
