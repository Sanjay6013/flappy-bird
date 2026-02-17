/**
 * Sky Pulse — Splash Screen
 *
 * Shows brand logo, loads data, then navigates to MainMenu.
 * Also handles age gate if birth year not set.
 */

import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {SplashScreenProps} from '@/navigation/types';
import {StorageService} from '@/services/StorageService';
import {usePlayerStore} from '@/store/playerSlice';
import {useGameStore} from '@/store/gameSlice';

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = CURRENT_YEAR - 100;
const MAX_YEAR = CURRENT_YEAR - 3;
const YEARS = Array.from({length: MAX_YEAR - MIN_YEAR + 1}, (_, i) => MAX_YEAR - i);

const SplashScreen: React.FC<SplashScreenProps> = ({navigation}) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2000);
  const [loading, setLoading] = useState(true);

  const {setBirthYear} = usePlayerStore();
  const {setBestScore} = useGameStore();

  useEffect(() => {
    // Animate logo in
    Animated.parallel([
      Animated.timing(logoOpacity, {toValue: 1, duration: 800, useNativeDriver: true}),
      Animated.spring(logoScale, {toValue: 1, useNativeDriver: true, friction: 4}),
    ]).start();

    bootstrap();
  }, []);

  const bootstrap = async () => {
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

    const {
      setUserId,
      equipSkin,
      unlockSkin,
      addCoins,
      addGems,
      setRemoveAds,
      setZenMode,
    } = usePlayerStore.getState();

    if (coins > 0) addCoins(coins);
    if (gems > 0) addGems(gems);
    equipSkin(equippedSkin);
    ownedSkins.forEach(id => unlockSkin(id));
    setRemoveAds(removeAds);
    setZenMode(zenMode);

    // Age gate
    if (!birthYear) {
      setLoading(false);
      setShowAgeGate(true);
      return;
    }

    proceed();
  };

  const proceed = () => {
    setTimeout(() => {
      navigation.replace('MainMenu');
    }, 200);
  };

  const onAgeConfirm = async () => {
    await StorageService.setBirthYear(selectedYear);
    setBirthYear(selectedYear);
    proceed();
  };

  if (showAgeGate) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.ageGateContainer}>
          <Text style={styles.ageGateTitle}>Before you fly...</Text>
          <Text style={styles.ageGateSubtitle}>Enter your birth year</Text>
          <View style={styles.pickerContainer}>
            <ScrollView
              style={styles.picker}
              showsVerticalScrollIndicator={false}
              snapToInterval={48}
              decelerationRate="fast">
              {YEARS.map(year => (
                <TouchableOpacity
                  key={year}
                  style={[
                    styles.yearItem,
                    selectedYear === year && styles.yearItemSelected,
                  ]}
                  onPress={() => setSelectedYear(year)}>
                  <Text
                    style={[
                      styles.yearText,
                      selectedYear === year && styles.yearTextSelected,
                    ]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <TouchableOpacity style={styles.confirmButton} onPress={onAgeConfirm}>
            <Text style={styles.confirmButtonText}>Let's Go!</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.logoContainer, {opacity: logoOpacity, transform: [{scale: logoScale}]}]}>
        <Text style={styles.logo}>SKY PULSE</Text>
        <Text style={styles.tagline}>How high can you fly?</Text>
      </Animated.View>
      <Text style={styles.loading}>Loading...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFD700',
    letterSpacing: 4,
    textShadowColor: '#FF6B6B',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#A8DADC',
    marginTop: 8,
    letterSpacing: 2,
  },
  loading: {
    position: 'absolute',
    bottom: 60,
    color: '#666',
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
    color: '#FFD700',
    marginBottom: 8,
  },
  ageGateSubtitle: {
    fontSize: 16,
    color: '#A8DADC',
    marginBottom: 32,
  },
  pickerContainer: {
    width: 120,
    height: 200,
    backgroundColor: '#16213E',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 32,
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
    backgroundColor: '#FFD700',
    borderRadius: 8,
  },
  yearText: {
    fontSize: 20,
    color: '#A8DADC',
  },
  yearTextSelected: {
    color: '#1a1a2e',
    fontWeight: '700',
  },
  confirmButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 30,
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
  },
});

export default SplashScreen;
