/**
 * Sky Pulse — HUD (Heads-Up Display)
 *
 * Shows score, pause button, and coin count during gameplay.
 */

import React, {memo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {ScoreCounter} from '@/components/ui/ScoreCounter';

interface HUDProps {
  score: number;
  coinsThisRun: number;
  onPause: () => void;
}

export const HUD = memo<HUDProps>(({score, coinsThisRun, onPause}) => {
  return (
    <View style={styles.container} pointerEvents="box-none">
      {/* Score — centered top */}
      <View style={styles.scoreArea}>
        <ScoreCounter score={score} />
      </View>

      {/* Coin counter — top left */}
      <View style={styles.coinBadge}>
        <Text style={styles.coinText}>🪙 {coinsThisRun}</Text>
      </View>

      {/* Pause — top right */}
      <TouchableOpacity style={styles.pauseButton} onPress={onPause}>
        <Text style={styles.pauseIcon}>⏸</Text>
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'box-none',
  },
  scoreArea: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  coinBadge: {
    position: 'absolute',
    top: 48,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  coinText: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 14,
  },
  pauseButton: {
    position: 'absolute',
    top: 44,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseIcon: {fontSize: 20},
});
