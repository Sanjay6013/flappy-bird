/**
 * Sky Pulse — Splash Screen
 *
 * Shows brand logo, loads data, then navigates to MainMenu.
 * Also handles age gate if birth year not set.
 */

import React, {useEffect, useRef, useState} from 'react';
import {View, Text, StyleSheet, Animated, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {SplashScreenProps} from '@/navigation/types';
import {StorageService} from '@/services/StorageService';
import {AchievementService} from '@/services/AchievementService';
import {AuthService} from '@/services/AuthService';
import {usePlayerStore} from '@/store/playerSlice';
import {useGameStore} from '@/store/gameSlice';
import {useSettingsStore} from '@/store/settingsSlice';
import {useProgressStore} from '@/store/progressSlice';
import {colors, shadows} from '@/theme';

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = CURRENT_YEAR - 100;
const MAX_YEAR = CURRENT_YEAR - 3;
const YEARS = Array.from({length: MAX_YEAR - MIN_YEAR + 1}, (_, i) => MAX_YEAR - i);

const SplashScreen: React.FC<SplashScreenProps> = ({navigation}) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const ageGateOpacity = useRef(new Animated.Value(0)).current;
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2000);
  const [, setLoading] = useState(true);

  const {setBirthYear} = usePlayerStore();
  const {setBestScore} = useGameStore();
  const {setDailyChallenge} = useProgressStore();

  useEffect(() => {
    // Animate logo in
    Animated.parallel([
      Animated.timing(logoOpacity, {toValue: 1, duration: 800, useNativeDriver: true}),
      Animated.spring(logoScale, {toValue: 1, useNativeDriver: true, friction: 4}),
    ]).start();

    bootstrap();
  }, []);

  const bootstrap = async () => {
    // Configure Google Sign-In and start auth state listener
    AuthService.configure();
    AuthService.listenAuthState();

    // Restore persisted difficulty before anything else
    await useSettingsStore.getState().loadDifficulty();

    // Load local data
    const bestScore = await StorageService.getBestScore();
    setBestScore(bestScore);

    const coins = await StorageService.getCoins();
    const gems = await StorageService.getGems();
    const equippedSkin = await StorageService.getEquippedSkin();
    const ownedSkins = await StorageService.getOwnedSkins();
    const birthYear = await StorageService.getBirthYear();
    const removeAds = await StorageService.getRemoveAds();
    const zenMode = await StorageService.getZenMode();
    const starterPack = await StorageService.getStarterPack();

    const {equipSkin, unlockSkin, addCoins, addGems, setRemoveAds, setZenMode, setStarterPackPurchased} =
      usePlayerStore.getState();

    if (coins > 0) addCoins(coins);
    if (gems > 0) addGems(gems);
    equipSkin(equippedSkin);
    ownedSkins.forEach(id => unlockSkin(id));
    setRemoveAds(removeAds);
    setZenMode(zenMode);
    setStarterPackPurchased(starterPack);

    // Restore daily challenges completed counter
    const dailyChallengesCompleted = await StorageService.getDailyChallengesCompleted();
    usePlayerStore.getState().setDailyChallengesCompleted(dailyChallengesCompleted);

    // Initialize achievements — load unlocked state and populate store
    const unlockedAchievements = await AchievementService.initialize();
    const fullAchievementList = AchievementService.buildFullList(unlockedAchievements);
    useProgressStore.getState().setAchievements(fullAchievementList);

    // Restore daily challenge progress for today (if any)
    const savedDC = await StorageService.getDailyChallengeProgress();
    const todayKey = new Date().toISOString().split('T')[0];
    if (savedDC && savedDC.date === todayKey) {
      const dc = useProgressStore.getState().dailyChallenge;
      if (dc && dc.date === todayKey) {
        setDailyChallenge({...dc, current: savedDC.current, completed: savedDC.completed});
      }
    }

    // Grant admin privileges if the user is already signed in with admin email
    await AuthService.applyAdminPrivileges();

    // Age gate
    if (!birthYear) {
      setLoading(false);
      setShowAgeGate(true);
      // Animate age gate in
      Animated.timing(ageGateOpacity, {toValue: 1, duration: 400, useNativeDriver: true}).start();
      return;
    }

    proceed();
  };

  const proceed = async () => {
    const signInPrompted = await StorageService.getSignInPrompted();
    setTimeout(() => {
      if (!signInPrompted) {
        // First launch — show sign-in screen (user can skip to guest)
        navigation.replace('SignIn');
      } else {
        navigation.replace('MainMenu');
      }
    }, 200);
  };

  const onAgeConfirm = async () => {
    await StorageService.setBirthYear(selectedYear);
    setBirthYear(selectedYear);
    proceed();
  };

  if (showAgeGate) {
    return (
      <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Age verification screen">
        <Animated.View style={[styles.ageGateContainer, {opacity: ageGateOpacity}]}>
          <Text style={styles.ageGateTitle}>Before you fly...</Text>
          <Text style={styles.ageGateSubtitle}>Enter your birth year</Text>
          <View style={styles.pickerContainer}>
            <ScrollView
              style={styles.picker}
              showsVerticalScrollIndicator={false}
              snapToInterval={48}
              decelerationRate="fast"
              accessibilityRole="adjustable"
              accessibilityLabel="Birth year picker">
              {YEARS.map(year => (
                <TouchableOpacity
                  key={year}
                  style={[styles.yearItem, selectedYear === year && styles.yearItemSelected]}
                  onPress={() => setSelectedYear(year)}
                  accessibilityLabel={`${year}`}
                  accessibilityState={{selected: selectedYear === year}}>
                  <Text style={[styles.yearText, selectedYear === year && styles.yearTextSelected]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <TouchableOpacity
            style={styles.confirmButton}
            onPress={onAgeConfirm}
            accessibilityLabel="Confirm birth year and continue"
            accessibilityRole="button">
            <Text style={styles.confirmButtonText}>Let's Go!</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container} accessible={true} accessibilityLabel="Sky Pulse loading screen">
      <Animated.View
        style={[styles.logoContainer, {opacity: logoOpacity, transform: [{scale: logoScale}]}]}
        accessibilityLabel="Sky Pulse">
        <Text style={styles.logo}>SKY PULSE</Text>
        <Text style={styles.tagline}>How high can you fly?</Text>
      </Animated.View>
      <View style={styles.loadingContainer} accessibilityLabel="Loading" accessibilityRole="progressbar">
        <ActivityIndicator color={colors.gold} size="small" />
        <Text style={styles.loading}>Loading...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 4,
    textShadowColor: colors.accent,
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
  },
  tagline: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 8,
    letterSpacing: 2,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loading: {
    color: colors.textTertiary,
    fontSize: 14,
  },
  // Age gate
  ageGateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  ageGateTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.gold,
    marginBottom: 8,
  },
  ageGateSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
  },
  pickerContainer: {
    width: 140,
    height: 200,
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 32,
    ...shadows.card,
  },
  picker: {
    flex: 1,
  },
  yearItem: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearItemSelected: {
    backgroundColor: colors.gold,
    borderRadius: 8,
  },
  yearText: {
    fontSize: 20,
    color: colors.textSecondary,
  },
  yearTextSelected: {
    color: colors.goldDark,
    fontWeight: '700',
  },
  confirmButton: {
    backgroundColor: colors.gold,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
    ...shadows.glow,
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.goldDark,
  },
});

export default SplashScreen;
