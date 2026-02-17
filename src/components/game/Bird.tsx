/**
 * Sky Pulse — Bird Component
 *
 * Renders the player bird (or ghost) at a given position.
 * Uses react-native-reanimated for smooth interpolation.
 */

import React, {useEffect} from 'react';
import {StyleSheet, Text} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const BIRD_SKINS: Record<string, string> = {
  default: '🐦',
  skin_blue: '🦋',
  skin_red: '🦜',
  skin_gold: '🦅',
  skin_neon: '✨',
  skin_dragon: '🐉',
};

interface BirdProps {
  x: number;
  y: number;
  angle: number; // radians
  skinId: string;
  alive: boolean;
  isGhost?: boolean;
  frame?: number;
}

export const Bird: React.FC<BirdProps> = ({
  x,
  y,
  angle,
  skinId,
  alive,
  isGhost = false,
  frame = 0,
}) => {
  const posX = useSharedValue(x);
  const posY = useSharedValue(y);
  const rot = useSharedValue(angle);
  const opacity = useSharedValue(isGhost ? 0.35 : 1);

  useEffect(() => {
    posX.value = withTiming(x, {duration: 16, easing: Easing.linear});
    posY.value = withTiming(y, {duration: 16, easing: Easing.linear});
    rot.value = withTiming(angle, {duration: 16, easing: Easing.linear});
  }, [x, y, angle]);

  useEffect(() => {
    if (!alive) {
      opacity.value = withTiming(0, {duration: 600});
    }
  }, [alive]);

  const animStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: posX.value - 24,
    top: posY.value - 18,
    opacity: opacity.value,
    transform: [{rotate: `${rot.value * (180 / Math.PI)}deg`}],
  }));

  const emoji = BIRD_SKINS[skinId] ?? BIRD_SKINS.default;

  return (
    <Animated.View style={[styles.bird, animStyle]}>
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bird: {
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {fontSize: 32},
});
