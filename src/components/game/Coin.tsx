/**
 * Sky Pulse — Coin Component
 */

import React, {useEffect, memo} from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import {StyleSheet, Text} from 'react-native';

interface CoinProps {
  x: number;
  y: number;
  type: 'gold' | 'gem';
  collected: boolean;
}

export const Coin = memo<CoinProps>(({x, y, type, collected}) => {
  const posX = useSharedValue(x);
  const posY = useSharedValue(y);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Track position via shared values so the UI thread renders correctly
  useEffect(() => {
    posX.value = x;
    posY.value = y;
  }, [x, y, posX, posY]);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.1, {duration: 400}), withTiming(0.9, {duration: 400})),
      -1,
      true,
    );
  }, [scale]);

  useEffect(() => {
    if (collected) {
      scale.value = withTiming(2, {duration: 150});
      opacity.value = withTiming(0, {duration: 250});
    }
  }, [collected, scale, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: posX.value - 12,
    top: posY.value - 12,
    transform: [{scale: scale.value}],
    opacity: opacity.value,
  }));

  const emoji = type === 'gem' ? '💎' : '🪙';

  return (
    <Animated.View style={animStyle}>
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  emoji: {fontSize: 20},
});
