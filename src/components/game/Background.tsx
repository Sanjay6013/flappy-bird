/**
 * Sky Pulse — Parallax Background
 *
 * Multi-layer scrolling background with time-of-day theming.
 * Layers scroll at different speeds for depth effect.
 * Accepts optional skin theme override for per-skin backgrounds.
 */

import React, {useEffect, useRef, memo} from 'react';
import {View, StyleSheet, Animated, Dimensions} from 'react-native';
import type {TimeOfDay} from '@/game/engine/GameLoop';
import type {SkinTheme} from '@/theme/skinThemes';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

interface BackgroundProps {
  timeOfDay: TimeOfDay;
  scrolling: boolean;
  skinTheme?: SkinTheme;
}

const DEFAULT_COLORS: Record<TimeOfDay, {sky: string; horizon: string; ground: string}> = {
  dawn: {sky: '#FF8C42', horizon: '#FFD166', ground: '#4E7C59'},
  day: {sky: '#87CEEB', horizon: '#B8E0FF', ground: '#4E7C59'},
  dusk: {sky: '#6B2D8B', horizon: '#FF6B6B', ground: '#2C4A1E'},
  night: {sky: '#0D1B2A', horizon: '#1B3A5C', ground: '#1A3A1A'},
  stormy: {sky: '#2C3E50', horizon: '#4A5568', ground: '#2C4A1E'},
};

export const Background = memo<BackgroundProps>(({timeOfDay, scrolling, skinTheme}) => {
  const cloudPos1 = useRef(new Animated.Value(0)).current;
  const cloudPos2 = useRef(new Animated.Value(SCREEN_WIDTH * 0.5)).current;

  const bgColors = skinTheme?.backgrounds[timeOfDay] ?? DEFAULT_COLORS[timeOfDay];
  const cloudColor = skinTheme?.cloud.color ?? '#FFFFFF';
  const cloudOpacity = skinTheme?.cloud.opacity ?? 0.7;

  useEffect(() => {
    if (!scrolling) return;

    const animateCloud = (pos: Animated.Value, speed: number, startX: number) => {
      pos.setValue(startX);
      return Animated.loop(
        Animated.timing(pos, {
          toValue: -SCREEN_WIDTH,
          duration: speed,
          useNativeDriver: true,
        }),
      );
    };

    const a1 = animateCloud(cloudPos1, 12000, SCREEN_WIDTH);
    const a2 = animateCloud(cloudPos2, 8000, SCREEN_WIDTH * 0.5);

    a1.start();
    a2.start();

    return () => {
      a1.stop();
      a2.stop();
    };
  }, [scrolling]);

  return (
    <View style={[styles.container, {backgroundColor: bgColors.sky}]}>
      {/* Sky gradient bands */}
      <View style={[styles.horizon, {backgroundColor: bgColors.horizon}]} />

      {/* Clouds (parallax layers) */}
      <Animated.View style={[styles.cloud, {transform: [{translateX: cloudPos1}], top: '15%'}]}>
        <View style={[styles.cloudShape, {backgroundColor: cloudColor, opacity: cloudOpacity}]} />
      </Animated.View>
      <Animated.View style={[styles.cloud, {transform: [{translateX: cloudPos2}], top: '30%'}]}>
        <View style={[styles.cloudShape, {width: 100, height: 30, backgroundColor: cloudColor, opacity: cloudOpacity * 0.7}]} />
      </Animated.View>

      {/* Ground */}
      <View style={[styles.ground, {backgroundColor: bgColors.ground}]}>
        <View style={styles.groundStripe} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  horizon: {
    position: 'absolute',
    bottom: '20%',
    left: 0,
    right: 0,
    height: '30%',
    opacity: 0.3,
  },
  cloud: {
    position: 'absolute',
  },
  cloudShape: {
    width: 120,
    height: 40,
    borderRadius: 20,
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  groundStripe: {
    height: 6,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
});
