/**
 * Sky Pulse — Feature Flags Service
 *
 * Provides runtime feature toggles for A/B testing and gradual rollouts.
 * All flags are fetched from Remote Config with local defaults.
 */

import {getRemoteBool, getRemoteNumber} from '@/config/remoteConfig';

export interface FeatureFlag {
  key: string;
  defaultValue: boolean;
  description: string;
}

// All available feature flags
export const FEATURE_FLAGS: Record<string, FeatureFlag> = {
  // Core gameplay
  GRAVITY_ZONES: {
    key: 'gravity_zones_enabled',
    defaultValue: true,
    description: 'Enable gravity zones in gameplay',
  },
  GHOST_RUN: {
    key: 'ghost_run_enabled',
    defaultValue: true,
    description: 'Enable ghost run replay feature',
  },
  // Social features
  FRIENDS_SYSTEM: {
    key: 'friends_system_enabled',
    defaultValue: false,
    description: 'Enable friend list and friends leaderboard',
  },
  REFERRAL_SYSTEM: {
    key: 'referral_system_enabled',
    defaultValue: false,
    description: 'Enable referral code system',
  },
  SOCIAL_SHARE: {
    key: 'social_share_enabled',
    defaultValue: true,
    description: 'Enable social sharing features',
  },

  // Monetization
  IAP_ENABLED: {
    key: 'iap_enabled',
    defaultValue: true,
    description: 'Enable in-app purchases',
  },
  ADS_ENABLED: {
    key: 'ads_enabled',
    defaultValue: true,
    description: 'Enable advertisements',
  },
  SEASON_PASS: {
    key: 'season_pass_enabled',
    defaultValue: true,
    description: 'Enable season pass system',
  },
  STARTER_PACK: {
    key: 'starter_pack_enabled',
    defaultValue: true,
    description: 'Enable starter pack offer',
  },

  // Game modes
  DAILY_CHALLENGE: {
    key: 'daily_challenge_enabled',
    defaultValue: true,
    description: 'Enable daily challenge mode',
  },
  ZEN_MODE: {
    key: 'zen_mode_enabled',
    defaultValue: true,
    description: 'Enable zen mode (no ads, no death)',
  },

  // UI/UX
  NEW_SKIN_SHOP: {
    key: 'new_skin_shop_enabled',
    defaultValue: false,
    description: 'Enable redesigned skin shop',
  },
  ACHIEVEMENTS_SYSTEM: {
    key: 'achievements_enabled',
    defaultValue: true,
    description: 'Enable achievements system',
  },

  // Testing
  DEBUG_MODE: {
    key: 'debug_mode',
    defaultValue: false,
    description: 'Enable debug overlays and tools',
  },
};

class FeatureFlagsServiceImpl {
  private cache: Map<string, boolean> = new Map();
  private lastFetch = 0;
  private cacheTTL = 60000; // 1 minute cache

  /**
   * Check if a feature is enabled
   */
  isEnabled(flagKey: string): boolean {
    // Check cache first
    if (this.cache.has(flagKey)) {
      return this.cache.get(flagKey)!;
    }

    const flag = FEATURE_FLAGS[flagKey];
    if (!flag) {
      console.warn(`[FeatureFlags] Unknown flag: ${flagKey}`);
      return false;
    }

    // Get from remote config
    const value = getRemoteBool(flag.key, flag.defaultValue);
    this.cache.set(flagKey, value);
    return value;
  }

  /**
   * Get a numeric feature flag (for gradual rollouts)
   */
  getNumberValue(flagKey: string, defaultValue: number = 0): number {
    return getRemoteNumber(flagKey, defaultValue);
  }

  /**
   * Refresh all feature flags from Remote Config
   */
  async refresh(): Promise<void> {
    const now = Date.now();
    if (now - this.lastFetch < this.cacheTTL) {
      return;
    }

    // Clear cache to force fresh fetch
    this.cache.clear();
    this.lastFetch = now;
  }

  /**
   * Clear the local cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get all enabled features (for analytics)
   */
  getEnabledFeatures(): string[] {
    const enabled: string[] = [];
    for (const key of Object.keys(FEATURE_FLAGS)) {
      if (this.isEnabled(key)) {
        enabled.push(key);
      }
    }
    return enabled;
  }

  /**
   * Check multiple flags at once
   */
  areEnabled(flagKeys: string[]): boolean {
    return flagKeys.every(key => this.isEnabled(key));
  }

  /**
   * Check if any of the flags are enabled
   */
  isAnyEnabled(flagKeys: string[]): boolean {
    return flagKeys.some(key => this.isEnabled(key));
  }
}

export const FeatureFlags = new FeatureFlagsServiceImpl();

// Convenience functions for common flags
export const isGravityZonesEnabled = () => FeatureFlags.isEnabled('GRAVITY_ZONES');
export const isGhostRunEnabled = () => FeatureFlags.isEnabled('GHOST_RUN');
export const isIAPEnabled = () => FeatureFlags.isEnabled('IAP_ENABLED');
export const isAdsEnabled = () => FeatureFlags.isEnabled('ADS_ENABLED');
export const isSeasonPassEnabled = () => FeatureFlags.isEnabled('SEASON_PASS');
export const isStarterPackEnabled = () => FeatureFlags.isEnabled('STARTER_PACK');
export const isDailyChallengeEnabled = () => FeatureFlags.isEnabled('DAILY_CHALLENGE');
export const isAchievementsEnabled = () => FeatureFlags.isEnabled('ACHIEVEMENTS_SYSTEM');
export const isZenModeEnabled = () => FeatureFlags.isEnabled('ZEN_MODE');
export const isFriendsEnabled = () => FeatureFlags.isEnabled('FRIENDS_SYSTEM');
export const isReferralEnabled = () => FeatureFlags.isEnabled('REFERRAL_SYSTEM');
export const isSocialShareEnabled = () => FeatureFlags.isEnabled('SOCIAL_SHARE');
