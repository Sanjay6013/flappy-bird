/**
 * Sky Pulse — Daily Challenge Screen
 *
 * Loaded from Firestore via Cloud Function (seedDailyChallenge).
 */

import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {DailyChallengeScreenProps} from '@/navigation/types';
import {useProgressStore} from '@/store/progressSlice';
import {AnalyticsService} from '@/services/AnalyticsService';
import {firestore} from '@/config/firebase';
import {colors, shadows} from '@/theme';

const todayKey = () => new Date().toISOString().split('T')[0]; // YYYY-MM-DD

const DailyChallengeScreen: React.FC<DailyChallengeScreenProps> = ({navigation}) => {
  const {dailyChallenge, setDailyChallenge} = useProgressStore();
  const [loading, setLoading] = useState(!dailyChallenge);

  useEffect(() => {
    AnalyticsService.trackScreenView('DailyChallenge');
    if (!dailyChallenge || dailyChallenge.date !== todayKey()) {
      loadChallenge();
    }
  }, []);

  const loadChallenge = async () => {
    setLoading(true);
    try {
      const doc = await firestore().collection('daily_challenge').doc(todayKey()).get();

      if (doc.exists) {
        const data = doc.data()!;
        setDailyChallenge({
          date: todayKey(),
          objective: data.objective,
          target: data.target,
          current: dailyChallenge?.date === todayKey() ? dailyChallenge.current : 0,
          completed: dailyChallenge?.date === todayKey() ? dailyChallenge.completed : false,
          rewardCoins: data.rewardCoins ?? 200,
          rewardGems: data.rewardGems ?? 2,
        });
      }
    } catch (error) {
      console.error('[DailyChallenge] Load failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const onPlay = () => {
    navigation.navigate('Game', {mode: 'daily_challenge', challengeDate: todayKey()});
  };

  const progress = dailyChallenge
    ? Math.min((dailyChallenge.current / dailyChallenge.target) * 100, 100)
    : 0;

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Daily Challenge screen">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title} accessibilityRole="header">Daily Challenge</Text>
        <View style={{width: 40}} />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.gold} size="large" style={{marginTop: 60}} accessibilityLabel="Loading challenge" />
      ) : !dailyChallenge ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyText}>No challenge today</Text>
          <Text style={styles.emptyHint}>Check back later!</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.dateCard} accessibilityLabel={`Today's date: ${new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}`}>
            <Text style={styles.dateIcon}>📆</Text>
            <Text style={styles.dateLabel}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          <View
            style={styles.challengeCard}
            accessible={true}
            accessibilityLabel={`Today's mission: ${dailyChallenge.objective}. Progress: ${dailyChallenge.current} of ${dailyChallenge.target}. ${dailyChallenge.completed ? 'Completed' : 'In progress'}`}>
            <Text style={styles.challengeTitle}>TODAY'S MISSION</Text>
            <Text style={styles.objective}>{dailyChallenge.objective}</Text>

            <View style={styles.progressContainer}>
              <View style={styles.progressBar} accessibilityLabel={`Progress: ${Math.round(progress)}%`}>
                <View style={[styles.progressFill, {width: `${progress}%`}]} />
              </View>
              <Text style={styles.progressText}>
                {dailyChallenge.current} / {dailyChallenge.target}
              </Text>
            </View>

            <View style={styles.rewardRow}>
              <Text style={styles.rewardLabel}>Reward:</Text>
              <Text style={styles.rewardValue} accessibilityLabel={`${dailyChallenge.rewardCoins} coins and ${dailyChallenge.rewardGems} gems`}>
                🪙 {dailyChallenge.rewardCoins} + 💎 {dailyChallenge.rewardGems}
              </Text>
            </View>

            {dailyChallenge.completed ? (
              <View style={styles.completedBanner} accessibilityLabel="Challenge completed!">
                <Text style={styles.completedIcon}>✅</Text>
                <Text style={styles.completedText}>Challenge Complete!</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.playButton}
                onPress={onPlay}
                accessibilityLabel="Play daily challenge"
                accessibilityRole="button"
                accessibilityHint="Starts the daily challenge game mode">
                <Text style={styles.playButtonText}>Play Now</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.refreshNote} accessibilityLabel="Challenge resets at midnight UTC">Challenge resets at midnight UTC</Text>
        </View>
      )}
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
  title: {color: colors.textPrimary, fontSize: 20, fontWeight: '800'},
  content: {padding: 20, flex: 1},
  dateCard: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dateIcon: {fontSize: 16},
  dateLabel: {color: colors.textSecondary, fontSize: 14, fontWeight: '600'},
  challengeCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.borderGold,
    ...shadows.card,
  },
  challengeTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 8,
  },
  objective: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
    lineHeight: 30,
  },
  progressContainer: {marginBottom: 16},
  progressBar: {
    height: 12,
    backgroundColor: colors.surfaceLight,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 6,
  },
  progressText: {color: colors.textSecondary, fontSize: 13, textAlign: 'right'},
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  rewardLabel: {color: colors.textSecondary, fontSize: 14},
  rewardValue: {color: colors.gold, fontWeight: '700', fontSize: 16},
  playButton: {
    backgroundColor: colors.gold,
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
    ...shadows.glow,
  },
  playButtonText: {color: colors.goldDark, fontWeight: '900', fontSize: 18},
  completedBanner: {
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: colors.success,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  completedIcon: {fontSize: 20, marginBottom: 4},
  completedText: {color: colors.success, fontWeight: '800', fontSize: 18},
  refreshNote: {color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 16},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32},
  emptyIcon: {fontSize: 48, marginBottom: 16},
  emptyText: {color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 6},
  emptyHint: {color: colors.textSecondary, fontSize: 14},
});

export default DailyChallengeScreen;
