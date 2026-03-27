/**
 * Sky Pulse — Analytics Service
 *
 * Wraps Firebase Analytics for consistent event naming.
 * All events follow Firebase recommended naming conventions.
 */

import analytics from '@react-native-firebase/analytics';

let initialized = false;

export const AnalyticsService = {
  init(): void {
    if (initialized) return;
    initialized = true;
  },

  async setUser(userId: string, properties: Record<string, string> = {}): Promise<void> {
    await analytics().setUserId(userId);
    for (const [key, value] of Object.entries(properties)) {
      await analytics().setUserProperty(key, value);
    }
  },

  async trackGameStart(mode: string): Promise<void> {
    await analytics().logEvent('game_start', {mode});
  },

  async trackGameOver(params: {
    score: number;
    bestScore: number;
    coinsEarned: number;
    gemsEarned: number;
    usedContinue: boolean;
    sessionDurationMs: number;
  }): Promise<void> {
    await analytics().logEvent('game_over', params);
    // Also log as level_end for Firebase funnel support
    await analytics().logLevelEnd({
      level: params.score,
      success: 'false' as any,
    });
  },

  async trackNewBest(score: number): Promise<void> {
    await analytics().logEvent('new_best_score', {score});
  },

  async trackCoinCollected(type: 'gold' | 'gem'): Promise<void> {
    await analytics().logEvent('coin_collected', {type});
  },

  async trackAdImpression(type: 'interstitial' | 'rewarded' | 'banner'): Promise<void> {
    await analytics().logEvent('ad_impression', {ad_type: type});
  },

  async trackAdRewardGranted(reason: string): Promise<void> {
    await analytics().logEvent('ad_reward_granted', {reason});
  },

  async trackPurchase(params: {productId: string; price: number; currency: string}): Promise<void> {
    await analytics().logPurchase({
      value: params.price,
      currency: params.currency,
      items: [{item_id: params.productId}],
    });
  },

  async trackSkinUnlocked(skinId: string): Promise<void> {
    await analytics().logEvent('skin_unlocked', {skin_id: skinId});
  },

  async trackDailyChallengeCompleted(date: string, score: number): Promise<void> {
    await analytics().logEvent('daily_challenge_completed', {date, score});
  },

  async trackShareCard(score: number): Promise<void> {
    await analytics().logShare({
      content_type: 'score_card',
      item_id: String(score),
      method: 'native_share',
    });
  },

  async trackReferral(code: string): Promise<void> {
    await analytics().logEvent('referral_used', {referral_code: code});
  },

  async trackScreenView(screenName: string): Promise<void> {
    await analytics().logScreenView({screen_name: screenName});
  },

  async trackFTUEStep(step: string): Promise<void> {
    await analytics().logEvent('ftue_step', {step});
  },

  async trackError(errorMessage: string, details: Record<string, unknown> = {}): Promise<void> {
    await analytics().logEvent('js_error', {
      error_message: errorMessage,
      ...details,
    });
  },

  async trackEvent(name: string, params: Record<string, unknown> = {}): Promise<void> {
    await analytics().logEvent(name, params);
  },
};
