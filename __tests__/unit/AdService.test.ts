/**
 * Sky Pulse — AdService unit tests
 *
 * Tests FTUE grace period, cooldown, n-game interval, ads-disabled flag.
 * The AdService uses module-level state, so we re-import via jest.isolateModules.
 */

// Mock react-native-google-mobile-ads
jest.mock('react-native-google-mobile-ads', () => ({
  InterstitialAd: {
    createForAdRequest: jest.fn(() => ({
      load: jest.fn(),
      loaded: false,
      addAdEventListener: jest.fn(() => jest.fn()),
      show: jest.fn(() => Promise.resolve()),
    })),
  },
  RewardedAd: {
    createForAdRequest: jest.fn(() => ({
      load: jest.fn(),
      loaded: false,
      addAdEventListener: jest.fn(() => jest.fn()),
      show: jest.fn(() => Promise.resolve()),
    })),
  },
  AdEventType: {CLOSED: 'closed', ERROR: 'error'},
  RewardedAdEventType: {EARNED_REWARD: 'earned_reward'},
}));

// Mock ads config
jest.mock('../../src/config/ads', () => ({
  AD_UNIT_IDS: {
    interstitial: 'ca-app-pub-test~interstitial',
    rewarded: 'ca-app-pub-test~rewarded',
  },
}));

// Mock Remote Config — return fallback values
jest.mock('../../src/config/remoteConfig', () => ({
  getRemoteNumber: (_key: string, fallback: number) => fallback,
  getRemoteString: (_key: string, fallback: string) => fallback,
  getRemoteBool: (_key: string, fallback: boolean) => fallback,
}));

// Helper: fresh AdService with reset internal state each test
function freshAdService() {
  let AdService: typeof import('../../src/services/AdService').AdService;
  jest.isolateModules(() => {
    AdService = require('../../src/services/AdService').AdService;
  });
  return AdService!;
}

describe('FTUE grace period', () => {
  it('shouldShowInterstitial returns false during FTUE grace (first 5 games)', () => {
    const svc = freshAdService();
    // Simulate 5 game-overs (grace = 5 games)
    for (let i = 0; i < 5; i++) {
      svc.onGameOver();
    }
    expect(svc.shouldShowInterstitial()).toBe(false);
  });

  it('shouldShowInterstitial returns true after FTUE grace when interval matches', () => {
    const svc = freshAdService();
    // Play 6 games (> grace of 5) — at game 6 and it's a multiple of 3 (n=3 interval)
    for (let i = 0; i < 6; i++) {
      svc.onGameOver();
    }
    expect(svc.shouldShowInterstitial()).toBe(true);
  });
});

describe('ads disabled (Remove Ads purchased)', () => {
  it('shouldShowInterstitial returns false when ads are disabled', () => {
    const svc = freshAdService();
    svc.setAdsEnabled(false);
    // Even past grace period
    for (let i = 0; i < 10; i++) {
      svc.onGameOver();
    }
    expect(svc.shouldShowInterstitial()).toBe(false);
  });

  it('shouldShowInterstitial returns true again after re-enabling ads', () => {
    const svc = freshAdService();
    svc.setAdsEnabled(false);
    svc.setAdsEnabled(true);
    for (let i = 0; i < 6; i++) {
      svc.onGameOver();
    }
    expect(svc.shouldShowInterstitial()).toBe(true);
  });
});

describe('n-game interval', () => {
  it('only shows on multiples of INTERSTITIAL_EVERY_N_GAMES (3)', () => {
    const svc = freshAdService();
    // Past grace (5 games), then check at games 7, 8, 9 — only 9 is multiple of 3
    for (let i = 0; i < 7; i++) svc.onGameOver();
    expect(svc.shouldShowInterstitial()).toBe(false); // 7 % 3 !== 0

    svc.onGameOver(); // 8
    expect(svc.shouldShowInterstitial()).toBe(false); // 8 % 3 !== 0

    svc.onGameOver(); // 9
    expect(svc.shouldShowInterstitial()).toBe(true);  // 9 % 3 === 0
  });
});

describe('isRewardedLoaded', () => {
  it('returns false when rewarded ad is not loaded', () => {
    const svc = freshAdService();
    expect(svc.isRewardedLoaded()).toBe(false);
  });
});

describe('init', () => {
  it('can be called without throwing', () => {
    const svc = freshAdService();
    expect(() => svc.init()).not.toThrow();
  });
});

describe('showRewarded', () => {
  it('calls onDismissed immediately when ad not loaded', () => {
    const svc = freshAdService();
    const onReward = jest.fn();
    const onDismissed = jest.fn();
    svc.showRewarded(onReward, onDismissed);
    expect(onDismissed).toHaveBeenCalledTimes(1);
    expect(onReward).not.toHaveBeenCalled();
  });
});

describe('showInterstitial', () => {
  it('resolves without throwing when ad is not loaded', async () => {
    const svc = freshAdService();
    await expect(svc.showInterstitial()).resolves.toBeUndefined();
  });
});
