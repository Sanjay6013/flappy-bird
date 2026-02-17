/**
 * Sky Pulse — Game Over Screen
 *
 * Shows score, best score, coins earned, share card, and retry CTA.
 * < 2 second transition target from death to this screen.
 */

import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Share,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {GameOverScreenProps} from '@/navigation/types';
import {AdService} from '@/services/AdService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {AudioService} from '@/services/AudioService';
import {useGameStore} from '@/store/gameSlice';

const GameOverScreen: React.FC<GameOverScreenProps> = ({navigation, route}) => {
  const {score, bestScore, coinsEarned, gemsEarned, isNewBest, deathClipAvailable} =
    route.params;

  const cardScale = useRef(new Animated.Value(0.8)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const {resetRun} = useGameStore();

  useEffect(() => {
    AnalyticsService.trackScreenView('GameOver');

    // Animate score card in
    Animated.parallel([
      Animated.spring(cardScale, {toValue: 1, useNativeDriver: true, friction: 5}),
      Animated.timing(cardOpacity, {toValue: 1, duration: 400, useNativeDriver: true}),
    ]).start();

    // Show interstitial if eligible
    if (AdService.shouldShowInterstitial()) {
      AdService.showInterstitial();
    }
  }, []);

  const onRetry = () => {
    AudioService.playSFX('button_click');
    resetRun();
    navigation.replace('Game', {mode: 'normal'});
  };

  const onHome = () => {
    AudioService.playSFX('button_click');
    resetRun();
    navigation.navigate('MainMenu');
  };

  const onShare = async () => {
    const message = `I scored ${score} in Sky Pulse! Can you beat me? 🐦`;
    try {
      await Share.share({message});
      AnalyticsService.trackShareCard(score);
    } catch {}
  };

  const onShareDeathClip = async () => {
    // Death clip sharing handled by ShareService
    AnalyticsService.trackDeathClipShared('native');
  };

  return (
    <SafeAreaView style={styles.container}>
      {isNewBest && (
        <View style={styles.newBestBanner}>
          <Text style={styles.newBestText}>NEW BEST!</Text>
        </View>
      )}

      <Animated.View
        style={[
          styles.card,
          {opacity: cardOpacity, transform: [{scale: cardScale}]},
        ]}>
        <Text style={styles.gameOverLabel}>GAME OVER</Text>

        <Text style={styles.scoreValue}>{score}</Text>
        <Text style={styles.scoreLabel}>SCORE</Text>

        <View style={styles.divider} />

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{bestScore}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{coinsEarned}</Text>
            <Text style={styles.statLabel}>Coins</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{gemsEarned}</Text>
            <Text style={styles.statLabel}>Gems</Text>
          </View>
        </View>

        {/* Share buttons */}
        <View style={styles.shareRow}>
          <TouchableOpacity style={styles.shareButton} onPress={onShare}>
            <Text style={styles.shareButtonText}>Share Score</Text>
          </TouchableOpacity>
          {deathClipAvailable && (
            <TouchableOpacity
              style={[styles.shareButton, styles.clipButton]}
              onPress={onShareDeathClip}>
              <Text style={styles.shareButtonText}>Share Clip</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Action buttons */}
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>PLAY AGAIN</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.homeButton} onPress={onHome}>
        <Text style={styles.homeButtonText}>Main Menu</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.leaderboardButton}
        onPress={() => navigation.navigate('Leaderboard', {defaultTab: 'friends'})}>
        <Text style={styles.leaderboardButtonText}>See Leaderboard</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  newBestBanner: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  newBestText: {
    color: '#1a1a2e',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 2,
  },
  card: {
    backgroundColor: '#16213E',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#0F3460',
  },
  gameOverLabel: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 12,
  },
  scoreValue: {
    fontSize: 80,
    fontWeight: '900',
    color: '#FFD700',
    lineHeight: 84,
  },
  scoreLabel: {
    color: '#A8DADC',
    fontSize: 14,
    letterSpacing: 2,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#0F3460',
    width: '100%',
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: 'white',
  },
  statLabel: {
    color: '#A8DADC',
    fontSize: 12,
    marginTop: 2,
  },
  shareRow: {
    flexDirection: 'row',
    gap: 12,
  },
  shareButton: {
    backgroundColor: '#0F3460',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  clipButton: {
    backgroundColor: '#FF6B6B',
  },
  shareButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 13,
  },
  retryButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 64,
    paddingVertical: 16,
    borderRadius: 40,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  retryButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1a1a2e',
    letterSpacing: 2,
  },
  homeButton: {
    backgroundColor: '#16213E',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },
  homeButtonText: {
    color: '#A8DADC',
    fontSize: 16,
    fontWeight: '600',
  },
  leaderboardButton: {
    paddingVertical: 12,
  },
  leaderboardButtonText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default GameOverScreen;
