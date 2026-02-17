/**
 * Sky Pulse — Ad Service
 *
 * Manages interstitial and rewarded ads with FTUE grace period,
 * cooldown enforcement, and UMP consent gating.
 */

import {
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import {AD_UNIT_IDS} from '@/config/ads';
import {getRemoteNumber} from '@/config/remoteConfig';
import {GAME_CONFIG} from '@/game/constants/GameConfig';

let interstitial: InterstitialAd | null = null;
let rewarded: RewardedAd | null = null;

let gamesPlayedCount = 0;
let lastInterstitialTime = 0;
let adsEnabled = true; // false if Remove Ads purchased

export const AdService = {
  init(): void {
    AdService.preloadInterstitial();
    AdService.preloadRewarded();
  },

  setAdsEnabled(enabled: boolean): void {
    adsEnabled = enabled;
  },

  preloadInterstitial(): void {
    const adUnitId = AD_UNIT_IDS.interstitial;
    interstitial = InterstitialAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });
    interstitial.load();
  },

  preloadRewarded(): void {
    const adUnitId = AD_UNIT_IDS.rewarded;
    rewarded = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });
    rewarded.load();
  },

  onGameOver(): void {
    gamesPlayedCount++;
  },

  shouldShowInterstitial(): boolean {
    if (!adsEnabled) return false;

    const ftueGrace = getRemoteNumber('ftue_ad_grace_games', GAME_CONFIG.FTUE_AD_GRACE_GAMES);
    if (gamesPlayedCount <= ftueGrace) return false;

    const cooldownMs = getRemoteNumber(
      'interstitial_cooldown_ms',
      GAME_CONFIG.INTERSTITIAL_COOLDOWN_MS,
    );
    const nGames = getRemoteNumber(
      'interstitial_every_n_games',
      GAME_CONFIG.INTERSTITIAL_EVERY_N_GAMES,
    );

    const cooldownOk = Date.now() - lastInterstitialTime >= cooldownMs;
    const countOk = gamesPlayedCount % nGames === 0;

    return cooldownOk && countOk;
  },

  showInterstitial(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!interstitial) {
        resolve();
        return;
      }

      if (!interstitial.loaded) {
        resolve();
        AdService.preloadInterstitial();
        return;
      }

      const unsubscribeClosed = interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          unsubscribeClosed();
          lastInterstitialTime = Date.now();
          AdService.preloadInterstitial();
          resolve();
        },
      );

      const unsubscribeError = interstitial.addAdEventListener(
        AdEventType.ERROR,
        () => {
          unsubscribeError();
          AdService.preloadInterstitial();
          resolve(); // Don't block game flow on ad error
        },
      );

      interstitial.show().catch(() => {
        resolve();
        AdService.preloadInterstitial();
      });
    });
  },

  showRewarded(
    onReward: () => void,
    onDismissed: () => void,
  ): void {
    if (!rewarded || !rewarded.loaded) {
      onDismissed();
      AdService.preloadRewarded();
      return;
    }

    rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      onReward();
    });

    rewarded.addAdEventListener(AdEventType.CLOSED, () => {
      onDismissed();
      AdService.preloadRewarded();
    });

    rewarded.show().catch(() => {
      onDismissed();
      AdService.preloadRewarded();
    });
  },

  isRewardedLoaded(): boolean {
    return rewarded?.loaded ?? false;
  },
};
