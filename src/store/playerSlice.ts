/**
 * Sky Pulse — Player Profile Slice (Zustand)
 */

import {create} from 'zustand';

export type AuthState = 'anonymous' | 'google' | 'signed_out';

export interface PlayerStore {
  userId: string | null;
  displayName: string;
  authState: AuthState;
  equippedSkinId: string;
  ownedSkinIds: string[];
  coins: number;
  gems: number;
  totalCoinsEarned: number;
  totalGemsEarned: number;
  lifetimeGamesPlayed: number;
  lifetimeBestScore: number;
  lifetimeDistance: number;
  referralCode: string | null;
  /** Has this player completed age gate? */
  ageVerified: boolean;
  /** Player's year of birth (0 = not set) */
  birthYear: number;
  isUnderAge: boolean;
  removeAds: boolean;
  zenModeUnlocked: boolean;
  starterPackPurchased: boolean;

  // Actions
  setUserId: (id: string) => void;
  setDisplayName: (name: string) => void;
  setAuthState: (state: AuthState) => void;
  equipSkin: (skinId: string) => void;
  unlockSkin: (skinId: string) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addGems: (amount: number) => void;
  spendGems: (amount: number) => boolean;
  setBirthYear: (year: number) => void;
  setRemoveAds: (value: boolean) => void;
  setZenMode: (value: boolean) => void;
  updateLifetimeStats: (score: number, coins: number, gems: number) => void;
  setReferralCode: (code: string) => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  userId: null,
  displayName: 'Player',
  authState: 'signed_out',
  equippedSkinId: 'default',
  ownedSkinIds: ['default'],
  coins: 0,
  gems: 0,
  totalCoinsEarned: 0,
  totalGemsEarned: 0,
  lifetimeGamesPlayed: 0,
  lifetimeBestScore: 0,
  lifetimeDistance: 0,
  referralCode: null,
  ageVerified: false,
  birthYear: 0,
  isUnderAge: false,
  removeAds: false,
  zenModeUnlocked: false,
  starterPackPurchased: false,

  setUserId: userId => set({userId}),
  setDisplayName: displayName => set({displayName}),
  setAuthState: authState => set({authState}),

  equipSkin: skinId => set({equippedSkinId: skinId}),
  unlockSkin: skinId =>
    set(state => ({
      ownedSkinIds: state.ownedSkinIds.includes(skinId)
        ? state.ownedSkinIds
        : [...state.ownedSkinIds, skinId],
    })),

  addCoins: amount =>
    set(state => ({
      coins: state.coins + amount,
      totalCoinsEarned: state.totalCoinsEarned + amount,
    })),

  spendCoins: amount => {
    const {coins} = get();
    if (coins < amount) return false;
    set(state => ({coins: state.coins - amount}));
    return true;
  },

  addGems: amount =>
    set(state => ({
      gems: state.gems + amount,
      totalGemsEarned: state.totalGemsEarned + amount,
    })),

  spendGems: amount => {
    const {gems} = get();
    if (gems < amount) return false;
    set(state => ({gems: state.gems - amount}));
    return true;
  },

  setBirthYear: year => {
    const age = new Date().getFullYear() - year;
    set({birthYear: year, ageVerified: true, isUnderAge: age < 13});
  },

  setRemoveAds: removeAds => set({removeAds}),
  setZenMode: zenModeUnlocked => set({zenModeUnlocked}),

  updateLifetimeStats: (score, coins, gems) =>
    set(state => ({
      lifetimeGamesPlayed: state.lifetimeGamesPlayed + 1,
      lifetimeBestScore: score > state.lifetimeBestScore ? score : state.lifetimeBestScore,
      totalCoinsEarned: state.totalCoinsEarned + coins,
      totalGemsEarned: state.totalGemsEarned + gems,
      coins: state.coins + coins,
      gems: state.gems + gems,
    })),

  setReferralCode: code => set({referralCode: code}),
}));
