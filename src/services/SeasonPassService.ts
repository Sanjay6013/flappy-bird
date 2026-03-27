/**
 * Sky Pulse — Season Pass Service
 *
 * Manages season pass progress, rewards, and tiers.
 */

import {StorageService} from './StorageService';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore} from '@/store/progressSlice';

export interface SeasonPassTier {
  level: number;
  xpRequired: number;
  rewardCoins: number;
  rewardGems: number;
  rewardSkinId?: string;
  isPremiumOnly: boolean;
}

export interface SeasonPassInfo {
  seasonId: string;
  seasonName: string;
  startDate: number;
  endDate: number;
  tiers: SeasonPassTier[];
}

// Default season pass configuration
const DEFAULT_SEASON: SeasonPassInfo = {
  seasonId: 'season_1',
  seasonName: 'Sky Season',
  startDate: Date.now(),
  endDate: Date.now() + 56 * 24 * 60 * 60 * 1000, // 8 weeks
  tiers: generateSeasonTiers(),
};

function generateSeasonTiers(): SeasonPassTier[] {
  const tiers: SeasonPassTier[] = [];
  const totalLevels = 50;
  let xpAccumulator = 0;

  for (let level = 1; level <= totalLevels; level++) {
    // XP requirement increases with each level
    const baseXP = 100;
    const xpIncrement = level * 20;
    xpAccumulator += baseXP + xpIncrement;

    // Rewards increase every 5 levels
    const isMilestone = level % 5 === 0;
    const coinReward = isMilestone ? level * 10 : level * 2;
    const gemReward = isMilestone ? Math.floor(level / 5) : Math.floor(level / 10);

    tiers.push({
      level,
      xpRequired: xpAccumulator,
      rewardCoins: coinReward,
      rewardGems: gemReward,
      rewardSkinId: level % 10 === 0 ? `skin_season_${level}` : undefined,
      isPremiumOnly: level > 40, // Last 10 levels are premium only
    });
  }

  return tiers;
}

const SEASON_PASS_STATE_KEY = '@sky_pulse:season_pass_state';

export interface SeasonPassState {
  isPremium: boolean;
  level: number;
  currentXP: number;
  claimedTierIds: number[]; // Level numbers claimed
}

export const SeasonPassService = {
  /**
   * Get current season pass info
   */
  getSeasonInfo(): SeasonPassInfo {
    return DEFAULT_SEASON;
  },

  /**
   * Load season pass state from storage
   */
  async loadState(): Promise<SeasonPassState | null> {
    try {
      const data = await StorageService.getItem(SEASON_PASS_STATE_KEY);
      if (data) {
        return JSON.parse(data) as SeasonPassState;
      }
    } catch (error) {
      console.error('[SeasonPassService] Failed to load state:', error);
    }
    return null;
  },

  /**
   * Save season pass state
   */
  async saveState(state: SeasonPassState): Promise<void> {
    try {
      await StorageService.setItem(SEASON_PASS_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('[SeasonPassService] Failed to save state:', error);
    }
  },

  /**
   * Get default state for new players
   */
  getDefaultState(): SeasonPassState {
    return {
      isPremium: false,
      level: 1,
      currentXP: 0,
      claimedTierIds: [],
    };
  },

  /**
   * Add XP to season pass
   */
  async addXP(amount: number): Promise<{newLevel: number; leveledUp: boolean}> {
    const state = await this.loadState();
    const currentState = state ?? this.getDefaultState();
    const seasonInfo = this.getSeasonInfo();

    let newXP = currentState.currentXP + amount;
    let newLevel = currentState.level;
    let leveledUp = false;

    // Check for level ups
    while (newLevel < seasonInfo.tiers.length) {
      const tierXP = seasonInfo.tiers[newLevel - 1].xpRequired;
      if (newXP >= tierXP) {
        newLevel++;
        leveledUp = true;
      } else {
        break;
      }
    }

    // Cap at max level
    if (newLevel >= seasonInfo.tiers.length) {
      newLevel = seasonInfo.tiers.length;
      newXP = seasonInfo.tiers[newLevel - 1].xpRequired;
    }

    const newState: SeasonPassState = {
      ...currentState,
      level: newLevel,
      currentXP: newXP,
    };

    await this.saveState(newState);

    // Update store
    const progressStore = useProgressStore.getState();
    progressStore.updateSeasonPass({
      seasonId: seasonInfo.seasonId,
      isPremium: newState.isPremium,
      level: newLevel,
      xp: newXP,
      xpToNextLevel: this.getXPToNextLevel(newLevel),
    });

    return {newLevel, leveledUp};
  },

  /**
   * Get XP needed for next level
   */
  getXPToNextLevel(currentLevel: number): number {
    const seasonInfo = this.getSeasonInfo();
    if (currentLevel >= seasonInfo.tiers.length) {
      return 0; // Max level
    }
    return seasonInfo.tiers[currentLevel - 1].xpRequired;
  },

  /**
   * Claim reward for a tier
   */
  async claimTier(level: number): Promise<boolean> {
    const state = await this.loadState();
    const currentState = state ?? this.getDefaultState();

    // Check if already claimed
    if (currentState.claimedTierIds.includes(level)) {
      return false;
    }

    // Check if tier is unlocked
    if (level > currentState.level) {
      return false;
    }

    const seasonInfo = this.getSeasonInfo();
    const tier = seasonInfo.tiers.find(t => t.level === level);
    if (!tier) {
      return false;
    }

    // Check premium requirement
    if (tier.isPremiumOnly && !currentState.isPremium) {
      return false;
    }

    // Grant rewards
    const playerStore = usePlayerStore.getState();
    if (tier.rewardCoins > 0) {
      playerStore.addCoins(tier.rewardCoins);
    }
    if (tier.rewardGems > 0) {
      playerStore.addGems(tier.rewardGems);
    }
    if (tier.rewardSkinId) {
      playerStore.unlockSkin(tier.rewardSkinId);
    }

    // Save new state
    const newState: SeasonPassState = {
      ...currentState,
      claimedTierIds: [...currentState.claimedTierIds, level],
    };
    await this.saveState(newState);

    return true;
  },

  /**
   * Upgrade to premium season pass
   */
  async upgradeToPremium(): Promise<void> {
    const state = await this.loadState();
    const currentState = state ?? this.getDefaultState();

    const newState: SeasonPassState = {
      ...currentState,
      isPremium: true,
    };

    await this.saveState(newState);

    // Update store
    const progressStore = useProgressStore.getState();
    progressStore.updateSeasonPass({
      seasonId: this.getSeasonInfo().seasonId,
      isPremium: true,
      level: newState.level,
      xp: newState.currentXP,
      xpToNextLevel: this.getXPToNextLevel(newState.level),
    });
  },

  /**
   * Get progress percentage for current level
   */
  async getProgressPercentage(): Promise<number> {
    const state = await this.loadState();
    const currentState = state ?? this.getDefaultState();
    const seasonInfo = this.getSeasonInfo();

    if (currentState.level >= seasonInfo.tiers.length) {
      return 100;
    }

    const currentTier = seasonInfo.tiers[currentState.level - 1];
    const nextTier = seasonInfo.tiers[currentState.level];

    if (!nextTier) {
      return 100;
    }

    const xpInCurrentLevel = currentState.currentXP - currentTier.xpRequired;
    const xpNeededForNext = nextTier.xpRequired - currentTier.xpRequired;

    return Math.min(100, Math.floor((xpInCurrentLevel / xpNeededForNext) * 100));
  },

  /**
   * Check if season has ended
   */
  isSeasonEnded(): boolean {
    const seasonInfo = this.getSeasonInfo();
    return Date.now() >= seasonInfo.endDate;
  },

  /**
   * Get days remaining in season
   */
  getDaysRemaining(): number {
    const seasonInfo = this.getSeasonInfo();
    const remaining = seasonInfo.endDate - Date.now();
    return Math.max(0, Math.ceil(remaining / (24 * 60 * 60 * 1000)));
  },
};
