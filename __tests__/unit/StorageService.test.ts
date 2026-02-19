/**
 * Sky Pulse — StorageService unit tests
 *
 * Uses the official AsyncStorage mock from @react-native-async-storage
 * Covers: scores, coins, gems, settings, skins, FTUE flags, ATT, referral, ghost run
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {StorageService} from '../../src/services/StorageService';

// Use the official in-memory mock
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

beforeEach(async () => {
  await AsyncStorage.clear();
});

// ── Best Score ────────────────────────────────────────────────────────────────

describe('best score', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getBestScore()).toBe(0);
  });

  it('stores and retrieves best score', async () => {
    await StorageService.setBestScore(42);
    expect(await StorageService.getBestScore()).toBe(42);
  });

  it('overwrites previous best score', async () => {
    await StorageService.setBestScore(10);
    await StorageService.setBestScore(99);
    expect(await StorageService.getBestScore()).toBe(99);
  });
});

// ── Coins ─────────────────────────────────────────────────────────────────────

describe('coins', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getCoins()).toBe(0);
  });

  it('stores and retrieves coin count', async () => {
    await StorageService.setCoins(500);
    expect(await StorageService.getCoins()).toBe(500);
  });
});

// ── Gems ──────────────────────────────────────────────────────────────────────

describe('gems', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getGems()).toBe(0);
  });

  it('stores and retrieves gem count', async () => {
    await StorageService.setGems(25);
    expect(await StorageService.getGems()).toBe(25);
  });
});

// ── Settings ──────────────────────────────────────────────────────────────────

describe('settings', () => {
  it('returns empty object when not set', async () => {
    expect(await StorageService.getSettings()).toEqual({});
  });

  it('stores and retrieves settings object', async () => {
    const settings = {soundEnabled: false, musicEnabled: true, language: 'hi'};
    await StorageService.setSettings(settings);
    expect(await StorageService.getSettings()).toEqual(settings);
  });

  it('overwrites previous settings', async () => {
    await StorageService.setSettings({soundEnabled: true});
    await StorageService.setSettings({soundEnabled: false, haptics: true});
    const s = await StorageService.getSettings();
    expect(s).toEqual({soundEnabled: false, haptics: true});
  });
});

// ── Games Played ──────────────────────────────────────────────────────────────

describe('games played', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getGamesPlayed()).toBe(0);
  });

  it('incrementGamesPlayed increments correctly', async () => {
    const first = await StorageService.incrementGamesPlayed();
    const second = await StorageService.incrementGamesPlayed();
    expect(first).toBe(1);
    expect(second).toBe(2);
    expect(await StorageService.getGamesPlayed()).toBe(2);
  });
});

// ── Skins ─────────────────────────────────────────────────────────────────────

describe('skins', () => {
  it('getEquippedSkin defaults to "default"', async () => {
    expect(await StorageService.getEquippedSkin()).toBe('default');
  });

  it('setEquippedSkin stores skin id', async () => {
    await StorageService.setEquippedSkin('neon');
    expect(await StorageService.getEquippedSkin()).toBe('neon');
  });

  it('getOwnedSkins defaults to ["default"]', async () => {
    expect(await StorageService.getOwnedSkins()).toEqual(['default']);
  });

  it('addOwnedSkin adds a new skin', async () => {
    await StorageService.addOwnedSkin('galaxy');
    const owned = await StorageService.getOwnedSkins();
    expect(owned).toContain('galaxy');
    expect(owned).toContain('default');
  });

  it('addOwnedSkin does not duplicate existing skins', async () => {
    await StorageService.addOwnedSkin('neon');
    await StorageService.addOwnedSkin('neon');
    const owned = await StorageService.getOwnedSkins();
    expect(owned.filter(s => s === 'neon')).toHaveLength(1);
  });
});

// ── Birth Year / Age Gate ─────────────────────────────────────────────────────

describe('birth year', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getBirthYear()).toBe(0);
  });

  it('stores and retrieves birth year', async () => {
    await StorageService.setBirthYear(2000);
    expect(await StorageService.getBirthYear()).toBe(2000);
  });
});

// ── IAP flags ─────────────────────────────────────────────────────────────────

describe('remove ads flag', () => {
  it('returns false when not set', async () => {
    expect(await StorageService.getRemoveAds()).toBe(false);
  });

  it('stores and retrieves true', async () => {
    await StorageService.setRemoveAds(true);
    expect(await StorageService.getRemoveAds()).toBe(true);
  });

  it('stores and retrieves false', async () => {
    await StorageService.setRemoveAds(true);
    await StorageService.setRemoveAds(false);
    expect(await StorageService.getRemoveAds()).toBe(false);
  });
});

describe('zen mode flag', () => {
  it('returns false when not set', async () => {
    expect(await StorageService.getZenMode()).toBe(false);
  });

  it('stores and retrieves true', async () => {
    await StorageService.setZenMode(true);
    expect(await StorageService.getZenMode()).toBe(true);
  });
});

// ── FTUE ──────────────────────────────────────────────────────────────────────

describe('FTUE games counter', () => {
  it('returns 0 when not set', async () => {
    expect(await StorageService.getFTUEGamesPlayed()).toBe(0);
  });

  it('incrementFTUEGames increments correctly', async () => {
    const first = await StorageService.incrementFTUEGames();
    const second = await StorageService.incrementFTUEGames();
    expect(first).toBe(1);
    expect(second).toBe(2);
  });
});

describe('ATT prompt tracking', () => {
  it('isATTPrompted returns false initially', async () => {
    expect(await StorageService.isATTPrompted()).toBe(false);
  });

  it('setATTPrompted marks as prompted', async () => {
    await StorageService.setATTPrompted();
    expect(await StorageService.isATTPrompted()).toBe(true);
  });
});

describe('notification prompt tracking', () => {
  it('isNotificationPrompted returns false initially', async () => {
    expect(await StorageService.isNotificationPrompted()).toBe(false);
  });

  it('setNotificationPrompted marks as prompted', async () => {
    await StorageService.setNotificationPrompted();
    expect(await StorageService.isNotificationPrompted()).toBe(true);
  });
});

// ── Referral ──────────────────────────────────────────────────────────────────

describe('referral code', () => {
  it('returns null when not set', async () => {
    expect(await StorageService.getReferralCode()).toBeNull();
  });

  it('stores and retrieves referral code', async () => {
    await StorageService.setReferralCode('SKY-XY7Z');
    expect(await StorageService.getReferralCode()).toBe('SKY-XY7Z');
  });
});

// ── Ghost Run ─────────────────────────────────────────────────────────────────

describe('ghost run persistence', () => {
  it('loadGhostRun returns null when not saved', async () => {
    expect(await StorageService.loadGhostRun()).toBeNull();
  });

  it('saves and loads ghost run data', async () => {
    const data = {score: 55, frames: [{x: 100, y: 200, angle: 0, timestamp: 1000}]};
    await StorageService.saveGhostRun(data);
    const loaded = await StorageService.loadGhostRun();
    expect(loaded).toEqual(data);
  });

  it('overwrites previous ghost run', async () => {
    await StorageService.saveGhostRun({score: 20});
    await StorageService.saveGhostRun({score: 80});
    const loaded = await StorageService.loadGhostRun() as any;
    expect(loaded.score).toBe(80);
  });
});

// ── clearAll ──────────────────────────────────────────────────────────────────

describe('clearAll', () => {
  it('removes all stored values', async () => {
    await StorageService.setBestScore(99);
    await StorageService.setCoins(500);
    await StorageService.setRemoveAds(true);
    await StorageService.setNotificationPrompted();

    await StorageService.clearAll();

    expect(await StorageService.getBestScore()).toBe(0);
    expect(await StorageService.getCoins()).toBe(0);
    expect(await StorageService.getRemoveAds()).toBe(false);
    expect(await StorageService.isNotificationPrompted()).toBe(false);
  });
});
