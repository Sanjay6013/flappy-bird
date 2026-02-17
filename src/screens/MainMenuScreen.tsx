/**
 * Sky Pulse — Main Menu Screen
 */

import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {MainMenuScreenProps} from '@/navigation/types';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {AudioService} from '@/services/AudioService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {getRemoteBool} from '@/config/remoteConfig';

const MainMenuScreen: React.FC<MainMenuScreenProps> = ({navigation}) => {
  const {bestScore} = useGameStore();
  const {coins, gems, displayName} = usePlayerStore();

  const birdBounce = useRef(new Animated.Value(0)).current;
  const titleFade = useRef(new Animated.Value(0)).current;

  const dailyChallengeEnabled = getRemoteBool('daily_challenge_enabled', true);
  const weeklyRewardEnabled = getRemoteBool('weekly_skin_enabled', true);

  useEffect(() => {
    AudioService.playMusic('menu');
    AnalyticsService.trackScreenView('MainMenu');

    // Animate title in
    Animated.timing(titleFade, {toValue: 1, duration: 600, useNativeDriver: true}).start();

    // Bird bouncing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(birdBounce, {toValue: -12, duration: 600, useNativeDriver: true}),
        Animated.timing(birdBounce, {toValue: 0, duration: 600, useNativeDriver: true}),
      ]),
    ).start();
  }, []);

  const onPlay = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Game', {mode: 'normal'});
  };

  const onDailyChallenge = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('DailyChallenge');
  };

  const onLeaderboard = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Leaderboard', {defaultTab: 'friends'});
  };

  const onShop = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Shop');
  };

  const onSettings = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Settings');
  };

  const onProfile = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('PlayerProfile');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header — currency */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileButton} onPress={onProfile}>
          <Text style={styles.profileName}>{displayName}</Text>
        </TouchableOpacity>
        <View style={styles.currencyRow}>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyIcon}>🪙</Text>
            <Text style={styles.currencyText}>{coins.toLocaleString()}</Text>
          </View>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyIcon}>💎</Text>
            <Text style={styles.currencyText}>{gems.toLocaleString()}</Text>
          </View>
        </View>
      </View>

      {/* Logo + Bird */}
      <Animated.View style={[styles.logoArea, {opacity: titleFade}]}>
        <Text style={styles.title}>SKY PULSE</Text>
        <Animated.Text
          style={[styles.bird, {transform: [{translateY: birdBounce}]}]}>
          🐦
        </Animated.Text>
        {bestScore > 0 && (
          <Text style={styles.bestScore}>Best: {bestScore}</Text>
        )}
      </Animated.View>

      {/* Main CTA */}
      <TouchableOpacity style={styles.playButton} onPress={onPlay}>
        <Text style={styles.playButtonText}>TAP TO PLAY</Text>
      </TouchableOpacity>

      {/* Secondary buttons */}
      <View style={styles.secondaryRow}>
        {dailyChallengeEnabled && (
          <TouchableOpacity style={styles.secondaryButton} onPress={onDailyChallenge}>
            <Text style={styles.secondaryIcon}>🏆</Text>
            <Text style={styles.secondaryLabel}>Daily</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.secondaryButton} onPress={onLeaderboard}>
          <Text style={styles.secondaryIcon}>🌍</Text>
          <Text style={styles.secondaryLabel}>Ranks</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={onShop}>
          <Text style={styles.secondaryIcon}>🛒</Text>
          <Text style={styles.secondaryLabel}>Shop</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={onSettings}>
          <Text style={styles.secondaryIcon}>⚙️</Text>
          <Text style={styles.secondaryLabel}>Settings</Text>
        </TouchableOpacity>
      </View>

      {weeklyRewardEnabled && (
        <TouchableOpacity style={styles.weeklyBanner}>
          <Text style={styles.weeklyText}>🎁 Free weekly skin — Tap to claim!</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
  },
  profileButton: {
    backgroundColor: '#16213E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  profileName: {
    color: '#A8DADC',
    fontSize: 14,
    fontWeight: '600',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  currencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  currencyIcon: {fontSize: 14},
  currencyText: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 14,
  },
  logoArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 4,
    textShadowColor: '#FF6B6B',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 12,
  },
  bird: {
    fontSize: 72,
    marginVertical: 16,
  },
  bestScore: {
    fontSize: 18,
    color: '#A8DADC',
    fontWeight: '600',
  },
  playButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 64,
    paddingVertical: 18,
    borderRadius: 40,
    marginBottom: 24,
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1a1a2e',
    letterSpacing: 2,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: '#16213E',
    padding: 12,
    borderRadius: 16,
    minWidth: 70,
  },
  secondaryIcon: {fontSize: 28},
  secondaryLabel: {
    color: '#A8DADC',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  weeklyBanner: {
    backgroundColor: '#16213E',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  weeklyText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MainMenuScreen;
