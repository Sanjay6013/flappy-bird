/**
 * Sky Pulse — Animation Utilities (react-native-reanimated v3)
 */

import {
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  Easing,
  type SharedValue,
  runOnJS,
} from 'react-native-reanimated';

export function fadeIn(opacity: SharedValue<number>, duration = 300): void {
  opacity.value = withTiming(1, {duration, easing: Easing.ease});
}

export function fadeOut(opacity: SharedValue<number>, duration = 300, callback?: () => void): void {
  opacity.value = withTiming(0, {duration, easing: Easing.ease}, finished => {
    if (finished && callback) runOnJS(callback)();
  });
}

export function bounceIn(scale: SharedValue<number>): void {
  scale.value = 0;
  scale.value = withSpring(1, {damping: 8, stiffness: 150});
}

export function pulse(scale: SharedValue<number>): void {
  scale.value = withRepeat(
    withSequence(
      withTiming(1.05, {duration: 500}),
      withTiming(1.0, {duration: 500}),
    ),
    -1, // infinite
    false,
  );
}

export function shake(translateX: SharedValue<number>): void {
  translateX.value = withSequence(
    withTiming(-10, {duration: 50}),
    withTiming(10, {duration: 50}),
    withTiming(-8, {duration: 50}),
    withTiming(8, {duration: 50}),
    withTiming(0, {duration: 50}),
  );
}

export function slideUp(translateY: SharedValue<number>, from = 60, duration = 400): void {
  translateY.value = from;
  translateY.value = withTiming(0, {duration, easing: Easing.out(Easing.quad)});
}
