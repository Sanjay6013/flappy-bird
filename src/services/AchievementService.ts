/**
 * Sky Pulse — Achievement Service
 *
 * Manages achievement definitions, checking conditions, and unlocking.
 * This is the single source of truth for all achievement metadata.
 */

import {StorageService} from './StorageService';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore, type Achievement} from '@/store/progressSlice';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  rewardCoins: number;
  rewardGems: number;
  rewardSkinId?: string;
  condition: AchievementCondition;
}

export type AchievementCondition =
  | {type: 'score'; value: number}
  | {type: 'coins'; value: number}
  | {type: 'games'; value: number}
  | {type: 'daily_challenges'; count: number};

const ACHIEVEMENTS_KEY = '@sky_pulse:achievements';

/**
 * Canonical achievement list — matches AchievementsScreen display exactly.
 */
export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first_flight',
    title: 'First Flight',
    description: 'Complete your first game',
    iconKey: '🐣',
    rewardCoins: 50,
    rewardGems: 0,
    condition: {type: 'games', value: 1},
  },
  {
    id: 'score_10',
    title: 'High Flyer',
    description: 'Score 10 points',
    iconKey: '🌤',
    rewardCoins: 100,
    rewardGems: 0,
    condition: {type: 'score', value: 10},
  },
  {
    id: 'score_25',
    title: 'Sky Dancer',
    description: 'Score 25 points',
    iconKey: '☁️',
    rewardCoins: 200,
    rewardGems: 1,
    condition: {type: 'score', value: 25},
  },
  {
    id: 'score_50',
    title: 'Cloud Rider',
    description: 'Score 50 points',
    iconKey: '🌊',
    rewardCoins: 300,
    rewardGems: 2,
    condition: {type: 'score', value: 50},
  },
  {
    id: 'score_100',
    title: 'Stratosphere',
    description: 'Score 100 points',
    iconKey: '🌟',
    rewardCoins: 500,
    rewardGems: 5,
    condition: {type: 'score', value: 100},
  },
  {
    id: 'score_200',
    title: 'Legend',
    description: 'Score 200 points',
    iconKey: '👑',
    rewardCoins: 1000,
    rewardGems: 10,
    condition: {type: 'score', value: 200},
  },
  {
    id: 'coins_1000',
    title: 'Coin Collector',
    description: 'Collect 1,000 coins',
    iconKey: '🪙',
    rewardCoins: 200,
    rewardGems: 2,
    condition: {type: 'coins', value: 1000},
  },
  {
    id: 'games_10',
    title: 'Committed',
    description: 'Play 10 games',
    iconKey: '🎮',
    rewardCoins: 100,
    rewardGems: 0,
    condition: {type: 'games', value: 10},
  },
  {
    id: 'games_100',
    title: 'Addicted',
    description: 'Play 100 games',
    iconKey: '🔥',
    rewardCoins: 500,
    rewardGems: 5,
    condition: {type: 'games', value: 100},
  },
  {
    id: 'daily_challenge_1',
    title: 'Daily Challenger',
    description: 'Complete 1 daily challenge',
    iconKey: '📅',
    rewardCoins: 200,
    rewardGems: 1,
    condition: {type: 'daily_challenges', count: 1},
  },
  {
    id: 'daily_challenge_7',
    title: 'Weekly Warrior',
    description: 'Complete 7 daily challenges',
    iconKey: '⚔️',
    rewardCoins: 700,
    rewardGems: 7,
    rewardSkinId: 'skin_warrior',
    condition: {type: 'daily_challenges', count: 7},
  },
];

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
}

export const AchievementService = {
  /**
   * Load unlocked achievement IDs from storage.
   */
  async initialize(): Promise<UnlockedAchievement[]> {
    try {
      const stored = await StorageService.getItem(ACHIEVEMENTS_KEY);
      if (stored) {
        return JSON.parse(stored) as UnlockedAchievement[];
      }
    } catch (error) {
      console.error('[AchievementService] Failed to load achievements:', error);
    }
    return [];
  },

  /**
   * Build the full Achievement[] list for the progress store,
   * merging definitions with unlocked state.
   */
  buildFullList(unlocked: UnlockedAchievement[]): Achievement[] {
    const unlockedMap = new Map(unlocked.map(u => [u.id, u.unlockedAt]));
    return ACHIEVEMENT_DEFINITIONS.map(def => ({
      id: def.id,
      title: def.title,
      description: def.description,
      iconKey: def.iconKey,
      rewardCoins: def.rewardCoins,
      rewardGems: def.rewardGems,
      rewardSkinId: def.rewardSkinId,
      unlocked: unlockedMap.has(def.id),
      unlockedAt: unlockedMap.get(def.id),
    }));
  },

  /**
   * Persist all unlocked achievements to storage.
   */
  async save(achievements: UnlockedAchievement[]): Promise<void> {
    try {
      await StorageService.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
    } catch (error) {
      console.error('[AchievementService] Failed to save achievements:', error);
    }
  },

  /**
   * Check all achievements and unlock any whose conditions are now met.
   * Returns IDs of newly unlocked achievements.
   */
  async checkAchievements(): Promise<string[]> {
    const playerStore = usePlayerStore.getState();
    const progressStore = useProgressStore.getState();

    // Only skip achievements that are already unlocked
    const alreadyUnlockedIds = new Set(
      progressStore.achievements.filter(a => a.unlocked).map(a => a.id),
    );

    const newlyUnlocked: UnlockedAchievement[] = [];

    for (const def of ACHIEVEMENT_DEFINITIONS) {
      if (alreadyUnlockedIds.has(def.id)) continue;

      if (this.checkCondition(def.condition, playerStore)) {
        const unlock: UnlockedAchievement = {id: def.id, unlockedAt: Date.now()};
        newlyUnlocked.push(unlock);

        // Mark unlocked in the store (sync update)
        progressStore.unlockAchievement(def.id);

        // Grant rewards
        if (def.rewardCoins > 0) playerStore.addCoins(def.rewardCoins);
        if (def.rewardGems > 0) playerStore.addGems(def.rewardGems);
        if (def.rewardSkinId) {
          playerStore.unlockSkin(def.rewardSkinId);
          await StorageService.addOwnedSkin(def.rewardSkinId);
        }
      }
    }

    if (newlyUnlocked.length > 0) {
      // Save ALL unlocked achievements (existing + new)
      const allUnlocked = useProgressStore
        .getState()
        .achievements.filter(a => a.unlocked)
        .map(a => ({id: a.id, unlockedAt: a.unlockedAt!}));
      await this.save(allUnlocked);

      // Persist updated coin/gem totals from rewards
      const {coins, gems} = usePlayerStore.getState();
      await StorageService.setCoins(coins);
      await StorageService.setGems(gems);

      // Store newly unlocked IDs for GameOverScreen display
      progressStore.setNewlyUnlocked(newlyUnlocked.map(u => u.id));
    }

    return newlyUnlocked.map(u => u.id);
  },

  /**
   * Check if a specific condition is met.
   */
  checkCondition(
    condition: AchievementCondition,
    playerStore: ReturnType<typeof usePlayerStore.getState>,
  ): boolean {
    switch (condition.type) {
      case 'score':
        return playerStore.lifetimeBestScore >= condition.value;
      case 'coins':
        return playerStore.totalCoinsEarned >= condition.value;
      case 'games':
        return playerStore.lifetimeGamesPlayed >= condition.value;
      case 'daily_challenges':
        return playerStore.dailyChallengesCompleted >= condition.count;
      default:
        return false;
    }
  },

  /**
   * Get all achievement definitions.
   */
  getAllDefinitions(): AchievementDefinition[] {
    return ACHIEVEMENT_DEFINITIONS;
  },
};
