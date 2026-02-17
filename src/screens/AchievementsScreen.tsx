/**
 * Sky Pulse — Achievements Screen
 */

import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {AchievementsScreenProps} from '@/navigation/types';
import {useProgressStore, type Achievement} from '@/store/progressSlice';
import {AnalyticsService} from '@/services/AnalyticsService';

const ALL_ACHIEVEMENTS: Achievement[] = [
  {id: 'first_flight', title: 'First Flight', description: 'Complete your first game', iconKey: '🐣', unlocked: false, rewardCoins: 50, rewardGems: 0},
  {id: 'score_10', title: 'High Flyer', description: 'Score 10 points', iconKey: '🌤', unlocked: false, rewardCoins: 100, rewardGems: 0},
  {id: 'score_25', title: 'Sky Dancer', description: 'Score 25 points', iconKey: '☁️', unlocked: false, rewardCoins: 200, rewardGems: 1},
  {id: 'score_50', title: 'Cloud Rider', description: 'Score 50 points', iconKey: '🌊', unlocked: false, rewardCoins: 300, rewardGems: 2},
  {id: 'score_100', title: 'Stratosphere', description: 'Score 100 points', iconKey: '🌟', unlocked: false, rewardCoins: 500, rewardGems: 5},
  {id: 'score_200', title: 'Legend', description: 'Score 200 points', iconKey: '👑', unlocked: false, rewardCoins: 1000, rewardGems: 10},
  {id: 'coins_1000', title: 'Coin Collector', description: 'Collect 1,000 coins', iconKey: '🪙', unlocked: false, rewardCoins: 200, rewardGems: 2},
  {id: 'games_10', title: 'Committed', description: 'Play 10 games', iconKey: '🎮', unlocked: false, rewardCoins: 100, rewardGems: 0},
  {id: 'games_100', title: 'Addicted', description: 'Play 100 games', iconKey: '🔥', unlocked: false, rewardCoins: 500, rewardGems: 5},
  {id: 'daily_challenge_1', title: 'Daily Challenger', description: 'Complete 1 daily challenge', iconKey: '📅', unlocked: false, rewardCoins: 200, rewardGems: 1},
  {id: 'daily_challenge_7', title: 'Weekly Warrior', description: 'Complete 7 daily challenges', iconKey: '⚔️', unlocked: false, rewardCoins: 700, rewardGems: 7, rewardSkinId: 'skin_warrior'},
];

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({navigation}) => {
  const {achievements} = useProgressStore();

  useEffect(() => {
    AnalyticsService.trackScreenView('Achievements');
  }, []);

  const mergedAchievements = ALL_ACHIEVEMENTS.map(a => {
    const stored = achievements.find(s => s.id === a.id);
    return stored ?? a;
  });

  const unlockedCount = mergedAchievements.filter(a => a.unlocked).length;

  const renderAchievement = ({item}: {item: Achievement}) => (
    <View style={[styles.card, !item.unlocked && styles.cardLocked]}>
      <Text style={[styles.icon, !item.unlocked && styles.iconLocked]}>{item.iconKey}</Text>
      <View style={styles.info}>
        <Text style={[styles.title, !item.unlocked && styles.titleLocked]}>{item.title}</Text>
        <Text style={styles.desc}>{item.description}</Text>
        <Text style={styles.reward}>
          +{item.rewardCoins} 🪙{item.rewardGems > 0 ? ` +${item.rewardGems} 💎` : ''}
          {item.rewardSkinId ? ' + Skin' : ''}
        </Text>
      </View>
      {item.unlocked && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Achievements</Text>
        <Text style={styles.progress}>{unlockedCount}/{mergedAchievements.length}</Text>
      </View>

      <FlatList
        data={mergedAchievements}
        keyExtractor={item => item.id}
        renderItem={renderAchievement}
        contentContainerStyle={styles.list}
      />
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
  headerTitle: {color: 'white', fontSize: 20, fontWeight: '800'},
  progress: {color: '#A8DADC', fontSize: 14, fontWeight: '600'},
  list: {padding: 16},
  card: {
    flexDirection: 'row',
    backgroundColor: '#16213E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  cardLocked: {borderColor: '#0F3460', opacity: 0.6},
  icon: {fontSize: 36, marginRight: 12},
  iconLocked: {opacity: 0.4},
  info: {flex: 1},
  title: {color: 'white', fontSize: 16, fontWeight: '700'},
  titleLocked: {color: '#A8DADC'},
  desc: {color: '#A8DADC', fontSize: 12, marginVertical: 2},
  reward: {color: '#FFD700', fontSize: 11, fontWeight: '600'},
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {color: 'white', fontWeight: '900', fontSize: 16},
});

export default AchievementsScreen;
