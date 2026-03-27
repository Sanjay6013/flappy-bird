/**
 * Sky Pulse — Main Menu Screen
 */

import React, {useEffect, useRef, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Animated, Modal} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {MainMenuScreenProps} from '@/navigation/types';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {AudioService} from '@/services/AudioService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {IAPService, IAP_SKUS} from '@/services/IAPService';
import {StorageService} from '@/services/StorageService';
import {getRemoteBool} from '@/config/remoteConfig';
import {colors, shadows} from '@/theme';

const STARTER_PACK_SHOWN_KEY = '@sky_pulse:starter_pack_shown';
const STARTER_PACK_MIN_GAMES = 15; // ~4h of gameplay at avg 16min/game

const MainMenuScreen: React.FC<MainMenuScreenProps> = ({navigation}) => {
  const {bestScore} = useGameStore();
  const {coins, gems, displayName, starterPackPurchased, lifetimeGamesPlayed, zenModeUnlocked} = usePlayerStore();
  const [showStarterPack, setShowStarterPack] = useState(false);
  const [starterPackError, setStarterPackError] = useState(false);

  const birdBounce = useRef(new Animated.Value(0)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const bounceAnimation = useRef<Animated.CompositeAnimation | null>(null);

  const dailyChallengeEnabled = getRemoteBool('daily_challenge_enabled', true);
  const weeklyRewardEnabled = getRemoteBool('weekly_skin_enabled', true);

  useEffect(() => {
    AudioService.playMusic('menu');
    AnalyticsService.trackScreenView('MainMenu');

    // Animate title in
    const titleAnimation = Animated.timing(titleFade, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    });
    titleAnimation.start();

    // Bird bouncing animation - store reference for cleanup
    bounceAnimation.current = Animated.loop(
      Animated.sequence([
        Animated.timing(birdBounce, {toValue: -12, duration: 600, useNativeDriver: true}),
        Animated.timing(birdBounce, {toValue: 0, duration: 600, useNativeDriver: true}),
      ]),
    );
    bounceAnimation.current.start();

    // Check if Starter Pack offer should show (4-8h gameplay, not purchased)
    checkStarterPackOffer();

    // Cleanup animations on unmount
    return () => {
      titleAnimation.stop();
      bounceAnimation.current?.stop();
      birdBounce.setValue(0);
      titleFade.setValue(0);
    };
  }, []);

  const checkStarterPackOffer = async () => {
    if (starterPackPurchased) return;
    if (lifetimeGamesPlayed < STARTER_PACK_MIN_GAMES) return;
    const shown = await StorageService.getItem(STARTER_PACK_SHOWN_KEY);
    if (shown) return;
    // Show the offer once
    await StorageService.setItem(STARTER_PACK_SHOWN_KEY, 'true');
    setShowStarterPack(true);
    AnalyticsService.trackFTUEStep('starter_pack_shown');
  };

  const onBuyStarterPack = async () => {
    setStarterPackError(false);
    try {
      await IAPService.purchase(IAP_SKUS.STARTER_PACK);
      setShowStarterPack(false);
    } catch {
      setStarterPackError(true);
    }
  };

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
    navigation.navigate('Shop' as any);
  };

  const onAchievements = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Achievements' as any);
  };

  const onZenMode = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Game', {mode: 'zen'});
  };

  const onSettings = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('Settings' as any);
  };

  const onProfile = () => {
    AudioService.playSFX('button_click');
    navigation.navigate('PlayerProfile' as any);
  };

  return (
    <SafeAreaView
      style={styles.container}
      accessible={true}
      accessibilityLabel="Sky Pulse main menu">
      {/* Starter Pack Offer Modal */}
      <Modal
        visible={showStarterPack}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStarterPack(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Badge */}
            <View style={styles.modalBadge}>
              <Text style={styles.modalBadgeText}>LIMITED OFFER</Text>
            </View>

            {/* Icon */}
            <View style={styles.modalIconBox}>
              <Text style={styles.modalIcon}>⚡</Text>
            </View>

            <Text style={styles.modalTitle}>Starter Pack</Text>
            <Text style={styles.modalSubtitle}>Everything you need to get started</Text>

            {/* Value breakdown */}
            <View style={styles.modalValueList}>
              <View style={styles.modalValueRow}>
                <Text style={styles.modalValueIcon}>💎</Text>
                <Text style={styles.modalValueText}>50 Gems</Text>
              </View>
              <View style={styles.modalValueRow}>
                <Text style={styles.modalValueIcon}>🐦</Text>
                <Text style={styles.modalValueText}>Exclusive Pioneer Skin</Text>
              </View>
            </View>

            {/* Price */}
            <Text style={styles.modalPrice}>$0.99</Text>

            {/* Error message */}
            {starterPackError && (
              <Text style={styles.modalError}>Purchase failed. Please try again.</Text>
            )}

            {/* Actions */}
            <TouchableOpacity
              style={styles.modalBuyBtn}
              onPress={onBuyStarterPack}
              accessibilityLabel="Buy Starter Pack for $0.99"
              accessibilityRole="button">
              <Text style={styles.modalBuyText}>Get It Now</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalDismissBtn}
              onPress={() => setShowStarterPack(false)}
              accessibilityLabel="Dismiss starter pack offer"
              accessibilityRole="button">
              <Text style={styles.modalDismissText}>No Thanks</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Header — currency */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={onProfile}
          accessibilityLabel={`Player profile: ${displayName}`}
          accessibilityRole="button"
          accessibilityHint="Opens your player profile">
          <Text style={styles.profileName}>{displayName}</Text>
        </TouchableOpacity>
        <View
          style={styles.currencyRow}
          accessibilityLabel={`${coins.toLocaleString()} coins, ${gems.toLocaleString()} gems`}>
          <View style={styles.currencyBadge} accessibilityLabel={`${coins.toLocaleString()} coins`}>
            <Text style={styles.currencyIcon}>🪙</Text>
            <Text style={styles.currencyText}>{coins.toLocaleString()}</Text>
          </View>
          <View style={styles.currencyBadge} accessibilityLabel={`${gems.toLocaleString()} gems`}>
            <Text style={styles.currencyIcon}>💎</Text>
            <Text style={styles.currencyText}>{gems.toLocaleString()}</Text>
          </View>
        </View>
      </View>

      {/* Logo + Bird */}
      <Animated.View
        style={[styles.logoArea, {opacity: titleFade}]}
        accessibilityLabel={bestScore > 0 ? `Sky Pulse. Best score: ${bestScore}` : 'Sky Pulse'}>
        <Text style={styles.title}>SKY PULSE</Text>
        <Animated.Text
          style={[styles.bird, {transform: [{translateY: birdBounce}]}]}
          accessibilityLabel="Bird mascot">
          🐦
        </Animated.Text>
        {bestScore > 0 && (
          <View style={styles.bestScoreRow}>
            <Text style={styles.bestScoreIcon}>🏆</Text>
            <Text style={styles.bestScore} accessibilityLabel={`Best score: ${bestScore}`}>
              {bestScore}
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Main CTA */}
      <TouchableOpacity
        style={styles.playButton}
        onPress={onPlay}
        accessibilityLabel="Tap to play"
        accessibilityRole="button"
        accessibilityHint="Starts a new game">
        <Text style={styles.playButtonText}>TAP TO PLAY</Text>
      </TouchableOpacity>

      {/* Zen mode button (only if purchased) */}
      {zenModeUnlocked && (
        <TouchableOpacity
          style={styles.zenButton}
          onPress={onZenMode}
          accessibilityLabel="Play Zen Mode"
          accessibilityRole="button"
          accessibilityHint="Starts a relaxing game without obstacles">
          <Text style={styles.zenButtonText}>🧘 Zen Mode</Text>
        </TouchableOpacity>
      )}

      {/* Secondary buttons */}
      <View
        style={styles.secondaryRow}
        accessibilityRole="toolbar"
        accessibilityLabel="Menu options">
        {dailyChallengeEnabled && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onDailyChallenge}
            accessibilityLabel="Daily Challenge"
            accessibilityRole="button"
            accessibilityHint="Opens today's daily challenge">
            <Text style={styles.secondaryIcon}>📅</Text>
            <Text style={styles.secondaryLabel}>Daily</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onLeaderboard}
          accessibilityLabel="Leaderboard"
          accessibilityRole="button"
          accessibilityHint="Opens the leaderboard rankings">
          <Text style={styles.secondaryIcon}>🌍</Text>
          <Text style={styles.secondaryLabel}>Ranks</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onAchievements}
          accessibilityLabel="Achievements"
          accessibilityRole="button"
          accessibilityHint="Opens your achievements">
          <Text style={styles.secondaryIcon}>🏆</Text>
          <Text style={styles.secondaryLabel}>Awards</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onShop}
          accessibilityLabel="Shop"
          accessibilityRole="button"
          accessibilityHint="Opens the in-game shop">
          <Text style={styles.secondaryIcon}>🛒</Text>
          <Text style={styles.secondaryLabel}>Shop</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onSettings}
          accessibilityLabel="Settings"
          accessibilityRole="button"
          accessibilityHint="Opens the settings screen">
          <Text style={styles.secondaryIcon}>⚙️</Text>
          <Text style={styles.secondaryLabel}>Settings</Text>
        </TouchableOpacity>
      </View>

      {weeklyRewardEnabled && (
        <TouchableOpacity
          style={styles.weeklyBanner}
          onPress={onShop}
          accessibilityLabel="Free weekly skin available. Tap to claim"
          accessibilityRole="button">
          <Text style={styles.weeklyText}>🎁 Free weekly skin — Tap to claim!</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  profileName: {
    color: colors.textSecondary,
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
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  currencyIcon: {fontSize: 14},
  currencyText: {
    color: colors.gold,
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
    color: colors.gold,
    letterSpacing: 4,
    textShadowColor: colors.accent,
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 12,
  },
  bird: {
    fontSize: 72,
    marginVertical: 16,
  },
  bestScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  bestScoreIcon: {fontSize: 22},
  bestScore: {
    fontSize: 22,
    color: colors.textSecondary,
    fontWeight: '800',
  },
  playButton: {
    backgroundColor: colors.gold,
    paddingVertical: 18,
    borderRadius: 40,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    ...shadows.glow,
  },
  playButtonText: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.goldDark,
    letterSpacing: 2,
  },
  zenButton: {
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  zenButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
    width: '100%',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 16,
    minWidth: 60,
    ...shadows.card,
  },
  secondaryIcon: {fontSize: 28},
  secondaryLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
  },
  weeklyBanner: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.borderGold,
    width: '100%',
    alignItems: 'center',
  },
  weeklyText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingTop: 12,
    paddingBottom: 24,
    paddingHorizontal: 28,
    alignItems: 'center',
    width: '100%',
    overflow: 'hidden',
    ...shadows.modal,
  },
  modalBadge: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 16,
  },
  modalBadgeText: {
    color: colors.textPrimary,
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1.5,
  },
  modalIconBox: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: colors.gold + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalIcon: {fontSize: 32},
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: colors.textTertiary,
    fontSize: 13,
    marginBottom: 18,
  },
  modalValueList: {
    width: '100%',
    backgroundColor: colors.surfaceLight,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 16,
  },
  modalValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalValueIcon: {fontSize: 20},
  modalValueText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  modalPrice: {
    color: colors.gold,
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 16,
  },
  modalError: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalBuyBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 15,
    borderRadius: 24,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
    ...shadows.glow,
  },
  modalBuyText: {
    color: colors.goldDark,
    fontWeight: '900',
    fontSize: 17,
  },
  modalDismissBtn: {
    paddingVertical: 8,
  },
  modalDismissText: {
    color: colors.textTertiary,
    fontSize: 14,
  },
});

export default MainMenuScreen;
