/**
 * Sky Pulse — Player Profile Screen
 *
 * Shows lifetime stats, referral code, and account management.
 */

import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Clipboard,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {PlayerProfileScreenProps} from '@/navigation/types';
import {usePlayerStore} from '@/store/playerSlice';
import {AnalyticsService} from '@/services/AnalyticsService';
import {colors, shadows} from '@/theme';

const PlayerProfileScreen: React.FC<PlayerProfileScreenProps> = ({navigation}) => {
  const {
    displayName,
    authState,
    coins,
    gems,
    totalCoinsEarned,
    lifetimeBestScore,
    lifetimeGamesPlayed,
    referralCode,
    ownedSkinIds,
  } = usePlayerStore();

  useEffect(() => {
    AnalyticsService.trackScreenView('PlayerProfile');
  }, []);

  const onShareReferral = async () => {
    if (!referralCode) return;
    const message = `Join me on Sky Pulse! Use my code "${referralCode}" for bonus coins. Download: https://skypulse.io/download`;
    try {
      await Share.share({message});
      AnalyticsService.trackReferral(referralCode);
    } catch {}
  };

  const onCopyCode = () => {
    if (!referralCode) return;
    Clipboard.setString(referralCode);
    Alert.alert('Copied!', 'Referral code copied to clipboard.');
  };

  const STAT_ICONS: Record<string, string> = {
    'Best Score': '🏆',
    'Games Played': '🎮',
    'Total Coins': '🪙',
    'Skins Owned': '🎨',
    'Gems': '💎',
    'Coins': '🪙',
  };

  const StatCard = ({label, value}: {label: string; value: string | number}) => (
    <View
      style={styles.statCard}
      accessible={true}
      accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statIcon}>{STAT_ICONS[label] ?? '📊'}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Player profile screen">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">Profile</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          style={styles.settingsButton}
          accessibilityLabel="Open settings"
          accessibilityRole="button">
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Avatar + name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>🐦</Text>
          </View>
          <Text style={styles.displayName}>{displayName}</Text>
          <Text style={styles.authBadge} accessibilityLabel={authState === 'google' ? 'Signed in with Google' : 'Guest account'}>
            {authState === 'google' ? '🔵 Google Account' : '👤 Guest'}
          </Text>
          {authState === 'anonymous' && (
            <TouchableOpacity
              style={styles.signInButton}
              accessibilityLabel="Sign in with Google to save progress"
              accessibilityRole="button">
              <Text style={styles.signInText}>Sign in with Google to save progress</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard label="Best Score" value={lifetimeBestScore} />
          <StatCard label="Games Played" value={lifetimeGamesPlayed} />
          <StatCard label="Total Coins" value={totalCoinsEarned.toLocaleString()} />
          <StatCard label="Skins Owned" value={ownedSkinIds.length} />
          <StatCard label="Gems" value={gems} />
          <StatCard label="Coins" value={coins.toLocaleString()} />
        </View>

        {/* Referral section */}
        <View style={styles.referralCard}>
          <Text style={styles.referralTitle}>Invite Friends</Text>
          <Text style={styles.referralDesc}>
            Share your code. You both get 200 coins when they play their first game!
          </Text>
          {referralCode ? (
            <>
              <View style={styles.codeRow} accessibilityLabel={`Referral code: ${referralCode}`}>
                <Text style={styles.referralCode}>{referralCode}</Text>
                <TouchableOpacity
                  onPress={onCopyCode}
                  style={styles.copyButton}
                  accessibilityLabel="Copy referral code"
                  accessibilityRole="button">
                  <Text style={styles.copyText}>Copy</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.shareReferralButton}
                onPress={onShareReferral}
                accessibilityLabel="Share invite link"
                accessibilityRole="button"
                accessibilityHint="Opens the share dialog with your referral link">
                <Text style={styles.shareReferralText}>Share Invite Link</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.noCodeText}>Sign in to get your referral code</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {padding: 8},
  backText: {color: colors.gold, fontSize: 24},
  headerTitle: {color: colors.textPrimary, fontSize: 20, fontWeight: '800'},
  settingsButton: {padding: 8},
  settingsIcon: {fontSize: 22},
  content: {padding: 20, paddingBottom: 48},
  avatarSection: {alignItems: 'center', marginBottom: 32},
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: colors.borderGold,
    ...shadows.glow,
  },
  avatarEmoji: {fontSize: 48},
  displayName: {color: colors.textPrimary, fontSize: 24, fontWeight: '800', marginBottom: 4},
  authBadge: {color: colors.textSecondary, fontSize: 13},
  signInButton: {
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 12,
  },
  signInText: {color: colors.textSecondary, fontSize: 13},
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '30%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    flex: 1,
    minWidth: '28%',
    ...shadows.card,
  },
  statIcon: {fontSize: 18, marginBottom: 4},
  statValue: {color: colors.gold, fontSize: 22, fontWeight: '900'},
  statLabel: {color: colors.textSecondary, fontSize: 11, marginTop: 2, textAlign: 'center'},
  referralCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  referralTitle: {color: colors.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: 6},
  referralDesc: {color: colors.textSecondary, fontSize: 13, marginBottom: 16, lineHeight: 20},
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  referralCode: {color: colors.gold, fontSize: 22, fontWeight: '900', flex: 1, letterSpacing: 3, fontFamily: 'monospace'},
  copyButton: {
    backgroundColor: colors.gold,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  copyText: {color: colors.goldDark, fontWeight: '700', fontSize: 13},
  shareReferralButton: {
    backgroundColor: colors.gold,
    padding: 14,
    borderRadius: 30,
    alignItems: 'center',
    ...shadows.glow,
  },
  shareReferralText: {color: colors.goldDark, fontWeight: '900', fontSize: 16},
  noCodeText: {color: colors.textSecondary, fontSize: 14, textAlign: 'center'},
});

export default PlayerProfileScreen;
