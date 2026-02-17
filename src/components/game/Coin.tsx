/**
 * Sky Pulse — Coin Component
 */

import React, {useEffect} from 'react';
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

export const Coin: React.FC<CoinProps> = ({x, y, type, collected}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    // Coin idle pulse animation
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, {duration: 400}),
        withTiming(0.9, {duration: 400}),
      ),
      -1,
      true,
    );
  }, []);

  useEffect(() => {
    if (collected) {
      scale.value = withTiming(2, {duration: 150});
      opacity.value = withTiming(0, {duration: 250});
    }
  }, [collected]);

  const animStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: x - 12,
    top: y - 12,
    transform: [{scale: scale.value}],
    opacity: opacity.value,
  }));

  const emoji = type === 'gem' ? '💎' : '🪙';

  return (
    <Animated.View style={animStyle}>
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  emoji: {fontSize: 20},
});
