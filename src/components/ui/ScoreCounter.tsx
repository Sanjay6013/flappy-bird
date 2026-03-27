/**
 * Sky Pulse — Score Counter Component
 *
 * Animated score display with milestone highlight.
 */

import React, {useEffect, useRef} from 'react';
import {StyleSheet, Animated} from 'react-native';
import {isMilestone} from '@/game/systems/ScoreSystem';

interface ScoreCounterProps {
  score: number;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({score}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const color = useRef(new Animated.Value(0)).current; // eslint-disable-line @typescript-eslint/no-unused-vars

  useEffect(() => {
    if (score > 0) {
      const isMile = isMilestone(score);
      Animated.sequence([
        Animated.timing(scale, {toValue: isMile ? 1.4 : 1.15, duration: 80, useNativeDriver: true}),
        Animated.timing(scale, {toValue: 1, duration: 120, useNativeDriver: true}),
      ]).start();
    }
  }, [score]);

  const textColor = isMilestone(score) ? '#FF6B6B' : 'white';

  return (
    <Animated.Text style={[styles.score, {transform: [{scale}], color: textColor}]}>
      {score}
    </Animated.Text>
  );
};

const styles = StyleSheet.create({
  score: {
    fontSize: 52,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
});
