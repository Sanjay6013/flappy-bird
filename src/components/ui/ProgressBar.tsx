/**
 * Sky Pulse — Progress Bar Component
 */

import React from 'react';
import {View, Text, StyleSheet, type StyleProp, type ViewStyle} from 'react-native';
import Animated, {useAnimatedStyle, withTiming} from 'react-native-reanimated';
import {colors} from '@/theme';

interface ProgressBarProps {
  progress: number; // 0..1
  color?: string;
  backgroundColor?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = colors.gold,
  backgroundColor = colors.surfaceLight,
  height = 12,
  showLabel = false,
  label,
  style,
}) => {
  const clampedProgress = Math.max(0, Math.min(1, progress));

  const fillStyle = useAnimatedStyle(() => ({
    width: withTiming(`${clampedProgress * 100}%` as unknown as number, {duration: 400}),
  }));

  return (
    <View style={style}>
      {showLabel && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.percent}>{Math.round(clampedProgress * 100)}%</Text>
        </View>
      )}
      <View style={[styles.track, {backgroundColor, height, borderRadius: height / 2}]}>
        <Animated.View
          style={[styles.fill, fillStyle, {backgroundColor: color, borderRadius: height / 2}]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  track: {overflow: 'hidden'},
  fill: {height: '100%'},
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {color: colors.textSecondary, fontSize: 12},
  percent: {color: colors.gold, fontSize: 12, fontWeight: '700'},
});
