/**
 * Sky Pulse — Storage Service
 *
 * AsyncStorage for settings/scores.
 * SQLite for achievements/history via react-native-sqlite-storage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  BEST_SCORE: '@sky_pulse:best_score',
  TOTAL_COINS: '@sky_pulse:total_coins',
  TOTAL_GEMS: '@sky_pulse:total_gems',
  EQUIPPED_SKIN: '@sky_pulse:equipped_skin',
  OWNED_SKINS: '@sky_pulse:owned_skins',
  SETTINGS: '@sky_pulse:settings',
  GAMES_PLAYED: '@sky_pulse:games_played',
  BIRTH_YEAR: '@sky_pulse:birth_year',
  REMOVE_ADS: '@sky_pulse:remove_ads',
  ZEN_MODE: '@sky_pulse:zen_mode',
  STARTER_PACK: '@sky_pulse:starter_pack',
  FTUE_GAMES_PLAYED: '@sky_pulse:ftue_games',
  ATT_PROMPTED: '@sky_pulse:att_prompted',
  NOTIFICATION_PROMPTED: '@sky_pulse:notif_prompted',
  REFERRAL_CODE: '@sky_pulse:referral_code',
  GHOST_RUN: '@sky_pulse:ghost_run',
  DAILY_CHALLENGE_DATE: '@sky_pulse:daily_challenge_date',
  DAILY_CHALLENGE_PROGRESS: '@sky_pulse:daily_challenge_progress',
  DAILY_CHALLENGES_COMPLETED: '@sky_pulse:daily_challenges_completed',
  SIGN_IN_PROMPTED: '@sky_pulse:sign_in_prompted',
} as const;

export const StorageService = {
  async getBestScore(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.BEST_SCORE);
    return val ? parseInt(val, 10) : 0;
  },

  async setBestScore(score: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.BEST_SCORE, String(score));
  },

  async getCoins(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.TOTAL_COINS);
    return val ? parseInt(val, 10) : 0;
  },

  async setCoins(amount: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.TOTAL_COINS, String(amount));
  },

  async getGems(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.TOTAL_GEMS);
    return val ? parseInt(val, 10) : 0;
  },

  async setGems(amount: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.TOTAL_GEMS, String(amount));
  },

  async getSettings(): Promise<Record<string, unknown>> {
    const val = await AsyncStorage.getItem(KEYS.SETTINGS);
    return val ? JSON.parse(val) : {};
  },

  async setSettings(settings: Record<string, unknown>): Promise<void> {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  async getGamesPlayed(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.GAMES_PLAYED);
    return val ? parseInt(val, 10) : 0;
  },

  async incrementGamesPlayed(): Promise<number> {
    const current = await StorageService.getGamesPlayed();
    const next = current + 1;
    await AsyncStorage.setItem(KEYS.GAMES_PLAYED, String(next));
    return next;
  },

  async getEquippedSkin(): Promise<string> {
    return (await AsyncStorage.getItem(KEYS.EQUIPPED_SKIN)) ?? 'default';
  },

  async setEquippedSkin(skinId: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.EQUIPPED_SKIN, skinId);
  },

  async getOwnedSkins(): Promise<string[]> {
    const val = await AsyncStorage.getItem(KEYS.OWNED_SKINS);
    return val ? JSON.parse(val) : ['default'];
  },

  async addOwnedSkin(skinId: string): Promise<void> {
    const existing = await StorageService.getOwnedSkins();
    if (!existing.includes(skinId)) {
      await AsyncStorage.setItem(KEYS.OWNED_SKINS, JSON.stringify([...existing, skinId]));
    }
  },

  async getBirthYear(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.BIRTH_YEAR);
    return val ? parseInt(val, 10) : 0;
  },

  async setBirthYear(year: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.BIRTH_YEAR, String(year));
  },

  async getRemoveAds(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.REMOVE_ADS)) === 'true';
  },

  async setRemoveAds(value: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.REMOVE_ADS, String(value));
  },

  async getZenMode(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.ZEN_MODE)) === 'true';
  },

  async setZenMode(value: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.ZEN_MODE, String(value));
  },

  async getStarterPack(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.STARTER_PACK)) === 'true';
  },

  async setStarterPack(value: boolean): Promise<void> {
    await AsyncStorage.setItem(KEYS.STARTER_PACK, String(value));
  },

  async getFTUEGamesPlayed(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.FTUE_GAMES_PLAYED);
    return val ? parseInt(val, 10) : 0;
  },

  async incrementFTUEGames(): Promise<number> {
    const cur = await StorageService.getFTUEGamesPlayed();
    const next = cur + 1;
    await AsyncStorage.setItem(KEYS.FTUE_GAMES_PLAYED, String(next));
    return next;
  },

  async isATTPrompted(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.ATT_PROMPTED)) === 'true';
  },

  async setATTPrompted(): Promise<void> {
    await AsyncStorage.setItem(KEYS.ATT_PROMPTED, 'true');
  },

  async isNotificationPrompted(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.NOTIFICATION_PROMPTED)) === 'true';
  },

  async setNotificationPrompted(): Promise<void> {
    await AsyncStorage.setItem(KEYS.NOTIFICATION_PROMPTED, 'true');
  },

  async getReferralCode(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.REFERRAL_CODE);
  },

  async setReferralCode(code: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.REFERRAL_CODE, code);
  },

  async saveGhostRun(data: object): Promise<void> {
    await AsyncStorage.setItem(KEYS.GHOST_RUN, JSON.stringify(data));
  },

  async loadGhostRun(): Promise<object | null> {
    const val = await AsyncStorage.getItem(KEYS.GHOST_RUN);
    return val ? JSON.parse(val) : null;
  },

  async getDailyChallengeProgress(): Promise<{
    date: string;
    current: number;
    completed: boolean;
  } | null> {
    const val = await AsyncStorage.getItem(KEYS.DAILY_CHALLENGE_PROGRESS);
    return val ? JSON.parse(val) : null;
  },

  async setDailyChallengeProgress(
    date: string,
    current: number,
    completed: boolean,
  ): Promise<void> {
    await AsyncStorage.setItem(
      KEYS.DAILY_CHALLENGE_PROGRESS,
      JSON.stringify({date, current, completed}),
    );
  },

  async getDailyChallengesCompleted(): Promise<number> {
    const val = await AsyncStorage.getItem(KEYS.DAILY_CHALLENGES_COMPLETED);
    return val ? parseInt(val, 10) : 0;
  },

  async setDailyChallengesCompleted(count: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.DAILY_CHALLENGES_COMPLETED, String(count));
  },

  async getSignInPrompted(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.SIGN_IN_PROMPTED)) === 'true';
  },

  async setSignInPrompted(): Promise<void> {
    await AsyncStorage.setItem(KEYS.SIGN_IN_PROMPTED, 'true');
  },

  async clearSignInPrompted(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.SIGN_IN_PROMPTED);
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  },

  // Generic key-value storage methods
  async getItem(key: string): Promise<string | null> {
    return AsyncStorage.getItem(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    await AsyncStorage.setItem(key, value);
  },

  async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};
