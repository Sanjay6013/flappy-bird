/**
 * Sky Pulse — Daily Challenge Screen
 *
 * Loaded from Firestore via Cloud Function (seedDailyChallenge).
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {DailyChallengeScreenProps} from '@/navigation/types';
import {useProgressStore} from '@/store/progressSlice';
import {AnalyticsService} from '@/services/AnalyticsService';
import {firestore} from '@/config/firebase';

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
      const doc = await firestore()
        .collection('daily_challenge')
        .doc(todayKey())
        .get();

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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Daily Challenge</Text>
        <View style={{width: 40}} />
      </View>

      {loading ? (
        <ActivityIndicator color="#FFD700" size="large" style={{marginTop: 60}} />
      ) : !dailyChallenge ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No challenge today. Check back later!</Text>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.dateCard}>
            <Text style={styles.dateLabel}>
              {new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}
            </Text>
          </View>

          <View style={styles.challengeCard}>
            <Text style={styles.challengeTitle}>Today's Mission</Text>
            <Text style={styles.objective}>{dailyChallenge.objective}</Text>

            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, {width: `${progress}%`}]} />
              </View>
              <Text style={styles.progressText}>
                {dailyChallenge.current} / {dailyChallenge.target}
              </Text>
            </View>

            <View style={styles.rewardRow}>
              <Text style={styles.rewardLabel}>Reward:</Text>
              <Text style={styles.rewardValue}>
                🪙 {dailyChallenge.rewardCoins} + 💎 {dailyChallenge.rewardGems}
              </Text>
            </View>

            {dailyChallenge.completed ? (
              <View style={styles.completedBanner}>
                <Text style={styles.completedText}>Challenge Complete!</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.playButton} onPress={onPlay}>
                <Text style={styles.playButtonText}>Play Now</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.refreshNote}>Challenge resets at midnight UTC</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#1a1a2e'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {padding: 8},
  backText: {color: '#FFD700', fontSize: 24},
  title: {color: 'white', fontSize: 20, fontWeight: '800'},
  content: {padding: 20, flex: 1},
  dateCard: {
    backgroundColor: '#16213E',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  dateLabel: {color: '#A8DADC', fontSize: 14, fontWeight: '600'},
  challengeCard: {
    backgroundColor: '#16213E',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  challengeTitle: {
    color: '#A8DADC',
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '700',
    marginBottom: 8,
  },
  objective: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
    lineHeight: 30,
  },
  progressContainer: {marginBottom: 16},
  progressBar: {
    height: 12,
    backgroundColor: '#0F3460',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 6,
  },
  progressText: {color: '#A8DADC', fontSize: 13, textAlign: 'right'},
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  rewardLabel: {color: '#A8DADC', fontSize: 14},
  rewardValue: {color: '#FFD700', fontWeight: '700', fontSize: 16},
  playButton: {
    backgroundColor: '#FFD700',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  playButtonText: {color: '#1a1a2e', fontWeight: '900', fontSize: 18},
  completedBanner: {
    backgroundColor: '#4CAF5020',
    borderWidth: 1,
    borderColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  completedText: {color: '#4CAF50', fontWeight: '800', fontSize: 18},
  refreshNote: {color: '#444', fontSize: 12, textAlign: 'center', marginTop: 16},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emptyText: {color: '#A8DADC', fontSize: 16},
});

export default DailyChallengeScreen;
