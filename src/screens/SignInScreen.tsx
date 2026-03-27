/**
 * Sky Pulse — Sign In Screen
 *
 * Shown on first launch. User can sign in with Google or skip to play as guest.
 * Anonymous session is already active — signing in links it so no progress is lost.
 */

import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {SignInScreenProps} from '@/navigation/types';
import {AuthService} from '@/services/AuthService';
import {StorageService} from '@/services/StorageService';
import {colors, shadows} from '@/theme';

const SignInScreen: React.FC<SignInScreenProps> = ({navigation}) => {
  const [loading, setLoading] = useState(false);

  const goToMainMenu = () => {
    navigation.replace('MainMenu');
  };

  const onSignInWithGoogle = async () => {
    if (!AuthService.isGoogleSignInAvailable()) {
      Alert.alert(
        'Not Available',
        'Google Sign-In is not configured yet. You can continue as a guest.',
      );
      return;
    }
    setLoading(true);
    const success = await AuthService.signInWithGoogle();
    setLoading(false);
    if (success) {
      await StorageService.setSignInPrompted();
      goToMainMenu();
    }
  };

  const onSkip = async () => {
    await StorageService.setSignInPrompted();
    goToMainMenu();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Branding */}
        <Text style={styles.logo}>SKY PULSE</Text>
        <Text style={styles.tagline}>How high can you fly?</Text>

        <View style={styles.divider} />

        {/* Sign-in pitch */}
        <Text style={styles.heading}>Save your progress</Text>
        <Text style={styles.body}>
          Sign in to keep your scores, unlock achievements across devices, and compete on the global
          leaderboard.
        </Text>

        {/* Google Sign-In button */}
        <TouchableOpacity
          style={[styles.googleButton, loading && styles.buttonDisabled]}
          onPress={onSignInWithGoogle}
          activeOpacity={0.8}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.goldDark} />
          ) : (
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          )}
        </TouchableOpacity>

        {/* Skip */}
        <TouchableOpacity style={styles.skipButton} onPress={onSkip} disabled={loading}>
          <Text style={styles.skipText}>Play as Guest</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          You can always sign in later from Settings. Your guest progress is preserved.
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logo: {
    fontSize: 42,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 4,
    textShadowColor: colors.accent,
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
  },
  tagline: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
    letterSpacing: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    width: '100%',
    marginVertical: 36,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  googleButton: {
    backgroundColor: colors.gold,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    ...shadows.glow,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  googleButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.goldDark,
    letterSpacing: 0.5,
  },
  skipButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  skipText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  note: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default SignInScreen;
