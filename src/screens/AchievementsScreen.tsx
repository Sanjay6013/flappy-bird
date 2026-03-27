/**
 * Sky Pulse — Achievements Screen
 */

import React, {useEffect} from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {AchievementsScreenProps} from '@/navigation/types';
import {useProgressStore, type Achievement} from '@/store/progressSlice';
import {ACHIEVEMENT_DEFINITIONS} from '@/services/AchievementService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {colors, shadows} from '@/theme';

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({navigation}) => {
  const {achievements} = useProgressStore();

  useEffect(() => {
    AnalyticsService.trackScreenView('Achievements');
  }, []);

  // Merge definitions with unlocked state from store
  const mergedAchievements: Achievement[] = ACHIEVEMENT_DEFINITIONS.map(def => {
    const stored = achievements.find(s => s.id === def.id);
    return stored ?? {
      id: def.id,
      title: def.title,
      description: def.description,
      iconKey: def.iconKey,
      rewardCoins: def.rewardCoins,
      rewardGems: def.rewardGems,
      rewardSkinId: def.rewardSkinId,
      unlocked: false,
    };
  });

  const unlockedCount = mergedAchievements.filter(a => a.unlocked).length;
  const progressPct = Math.round((unlockedCount / mergedAchievements.length) * 100);

  const renderAchievement = ({item}: {item: Achievement}) => (
    <View
      style={[styles.card, !item.unlocked && styles.cardLocked]}
      accessible={true}
      accessibilityLabel={`${item.title}. ${item.description}. ${item.unlocked ? 'Unlocked' : 'Locked'}. Reward: ${item.rewardCoins} coins${item.rewardGems > 0 ? ` and ${item.rewardGems} gems` : ''}`}>
      <View style={[styles.iconContainer, !item.unlocked && styles.iconContainerLocked]}>
        <Text style={styles.icon}>{item.unlocked ? item.iconKey : '🔒'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.cardTitle, !item.unlocked && styles.titleLocked]}>{item.title}</Text>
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
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Achievements screen">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">Achievements</Text>
        <Text
          style={styles.progress}
          accessibilityLabel={`${unlockedCount} of ${mergedAchievements.length} achievements unlocked`}>
          {unlockedCount}/{mergedAchievements.length}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, {width: `${progressPct}%`}]} />
        </View>
        <Text style={styles.progressPct}>{progressPct}%</Text>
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
  progress: {color: colors.textSecondary, fontSize: 14, fontWeight: '600'},
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 4,
  },
  progressPct: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '700',
    minWidth: 32,
    textAlign: 'right',
  },
  list: {padding: 16, paddingBottom: 24},
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderGold,
    ...shadows.card,
  },
  cardLocked: {borderColor: colors.border, opacity: 0.75},
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  iconContainerLocked: {
    backgroundColor: colors.surface,
  },
  icon: {fontSize: 24},
  info: {flex: 1},
  cardTitle: {color: colors.textPrimary, fontSize: 16, fontWeight: '700'},
  titleLocked: {color: colors.textSecondary},
  desc: {color: colors.textSecondary, fontSize: 12, marginVertical: 2},
  reward: {color: colors.gold, fontSize: 11, fontWeight: '600'},
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {color: colors.goldDark, fontWeight: '900', fontSize: 16},
});

export default AchievementsScreen;
