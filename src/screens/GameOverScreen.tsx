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
  AccessibilityInfo,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {GameOverScreenProps} from '@/navigation/types';
import {AdService} from '@/services/AdService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {AudioService} from '@/services/AudioService';
import {useGameStore} from '@/store/gameSlice';
import {useProgressStore} from '@/store/progressSlice';
import {colors, shadows} from '@/theme';

const GameOverScreen: React.FC<GameOverScreenProps> = ({navigation, route}) => {
  const {score, bestScore, coinsEarned, gemsEarned, isNewBest} = route.params;

  const cardScale = useRef(new Animated.Value(0.8)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const stat1Opacity = useRef(new Animated.Value(0)).current;
  const stat2Opacity = useRef(new Animated.Value(0)).current;
  const stat3Opacity = useRef(new Animated.Value(0)).current;
  const achieveOpacity = useRef(new Animated.Value(0)).current;
  const {resetRun} = useGameStore();
  const {newlyUnlockedIds, achievements, setNewlyUnlocked} = useProgressStore();

  // Snapshot newly unlocked achievements and clear them so they don't show again
  const unlockedThisGame = useRef(newlyUnlockedIds).current;
  const unlockedDetails = achievements.filter(a => unlockedThisGame.includes(a.id));

  useEffect(() => {
    AnalyticsService.trackScreenView('GameOver');

    // Animate score card in
    Animated.parallel([
      Animated.spring(cardScale, {toValue: 1, useNativeDriver: true, friction: 5}),
      Animated.timing(cardOpacity, {toValue: 1, duration: 400, useNativeDriver: true}),
    ]).start();

    // Stagger stat items after card appears
    setTimeout(() => {
      Animated.stagger(120, [
        Animated.timing(stat1Opacity, {toValue: 1, duration: 300, useNativeDriver: true}),
        Animated.timing(stat2Opacity, {toValue: 1, duration: 300, useNativeDriver: true}),
        Animated.timing(stat3Opacity, {toValue: 1, duration: 300, useNativeDriver: true}),
      ]).start();
    }, 300);

    // Animate achievement banner after stats
    if (unlockedDetails.length > 0) {
      setTimeout(() => {
        Animated.timing(achieveOpacity, {toValue: 1, duration: 400, useNativeDriver: true}).start();
      }, 900);
    }

    // Clear newly unlocked so they don't re-show on next visit
    setNewlyUnlocked([]);

    // Announce score for screen readers
    const announcement = isNewBest
      ? `Game over. New best score: ${score}. You earned ${coinsEarned} coins and ${gemsEarned} gems.`
      : `Game over. Score: ${score}. Best: ${bestScore}. You earned ${coinsEarned} coins and ${gemsEarned} gems.`;
    AccessibilityInfo.announceForAccessibility(announcement);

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

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Game over screen">
      {isNewBest && (
        <View
          style={styles.newBestBanner}
          accessibilityLabel="New best score achieved!"
          accessibilityRole="text">
          <Text style={styles.newBestText}>NEW BEST!</Text>
        </View>
      )}

      <Animated.View
        style={[styles.card, {opacity: cardOpacity, transform: [{scale: cardScale}]}]}
        accessibilityLabel={`Game over. Score: ${score}. Best: ${bestScore}. Coins earned: ${coinsEarned}. Gems earned: ${gemsEarned}`}>
        <Text style={styles.gameOverLabel}>GAME OVER</Text>

        <Text style={styles.scoreValue} accessibilityLabel={`Score: ${score}`}>
          {score}
        </Text>
        <Text style={styles.scoreLabel}>SCORE</Text>

        <View style={styles.divider} />

        <View
          style={styles.statsRow}
          accessibilityLabel={`Best: ${bestScore}, Coins: ${coinsEarned}, Gems: ${gemsEarned}`}>
          <Animated.View style={[styles.statItem, {opacity: stat1Opacity}]} accessibilityLabel={`Best score: ${bestScore}`}>
            <Text style={styles.statIcon}>🏆</Text>
            <Text style={styles.statValue}>{bestScore}</Text>
            <Text style={styles.statLabel}>Best</Text>
          </Animated.View>
          <Animated.View style={[styles.statItem, {opacity: stat2Opacity}]} accessibilityLabel={`Coins earned: ${coinsEarned}`}>
            <Text style={styles.statIcon}>🪙</Text>
            <Text style={styles.statValue}>{coinsEarned}</Text>
            <Text style={styles.statLabel}>Coins</Text>
          </Animated.View>
          <Animated.View style={[styles.statItem, {opacity: stat3Opacity}]} accessibilityLabel={`Gems earned: ${gemsEarned}`}>
            <Text style={styles.statIcon}>💎</Text>
            <Text style={styles.statValue}>{gemsEarned}</Text>
            <Text style={styles.statLabel}>Gems</Text>
          </Animated.View>
        </View>

        {/* Share button */}
        <TouchableOpacity
          style={styles.shareButton}
          onPress={onShare}
          accessibilityLabel={`Share your score of ${score}`}
          accessibilityRole="button"
          accessibilityHint="Opens the share dialog to share your score">
          <Text style={styles.shareButtonText}>Share Score</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Achievement unlocks */}
      {unlockedDetails.length > 0 && (
        <Animated.View
          style={[styles.achieveContainer, {opacity: achieveOpacity}]}
          accessibilityLabel={`${unlockedDetails.length} achievement${unlockedDetails.length > 1 ? 's' : ''} unlocked`}>
          <Text style={styles.achieveHeader}>ACHIEVEMENT UNLOCKED!</Text>
          {unlockedDetails.map(a => (
            <View key={a.id} style={styles.achieveRow}>
              <Text style={styles.achieveIcon}>{a.iconKey}</Text>
              <View style={styles.achieveInfo}>
                <Text style={styles.achieveTitle}>{a.title}</Text>
                <Text style={styles.achieveReward}>
                  +{a.rewardCoins} 🪙{a.rewardGems > 0 ? ` +${a.rewardGems} 💎` : ''}
                </Text>
              </View>
            </View>
          ))}
        </Animated.View>
      )}

      {/* Action buttons */}
      <TouchableOpacity
        style={styles.retryButton}
        onPress={onRetry}
        accessibilityLabel="Play again"
        accessibilityRole="button"
        accessibilityHint="Starts a new game">
        <Text style={styles.retryButtonText}>PLAY AGAIN</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.homeButton}
        onPress={onHome}
        accessibilityLabel="Return to main menu"
        accessibilityRole="button"
        accessibilityHint="Returns to the main menu">
        <Text style={styles.homeButtonText}>Main Menu</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.leaderboardButton}
        onPress={() => navigation.navigate('Leaderboard', {defaultTab: 'friends'})}
        accessibilityLabel="See leaderboard"
        accessibilityRole="button"
        accessibilityHint="Opens the leaderboard rankings">
        <Text style={styles.leaderboardButtonText}>See Leaderboard</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  newBestBanner: {
    backgroundColor: colors.gold,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
    ...shadows.glow,
  },
  newBestText: {
    color: colors.goldDark,
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  gameOverLabel: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 12,
  },
  scoreValue: {
    fontSize: 80,
    fontWeight: '900',
    color: colors.gold,
    lineHeight: 84,
  },
  scoreLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    letterSpacing: 2,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    width: '100%',
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
    gap: 16,
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  shareButton: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  shareButtonText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  retryButton: {
    backgroundColor: colors.gold,
    paddingHorizontal: 64,
    paddingVertical: 16,
    borderRadius: 40,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    ...shadows.glow,
  },
  retryButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.goldDark,
    letterSpacing: 2,
  },
  homeButton: {
    backgroundColor: colors.surface,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  homeButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  leaderboardButton: {
    paddingVertical: 12,
  },
  leaderboardButtonText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  // Achievement unlock banner
  achieveContainer: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.borderGold,
    ...shadows.card,
  },
  achieveHeader: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 12,
  },
  achieveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  achieveIcon: {
    fontSize: 24,
  },
  achieveInfo: {
    flex: 1,
  },
  achieveTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  achieveReward: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});

export default GameOverScreen;
