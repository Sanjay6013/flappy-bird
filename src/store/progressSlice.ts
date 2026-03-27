/**
 * Sky Pulse — Progress / Achievements / Season Pass Slice (Zustand)
 */

import {create} from 'zustand';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  unlocked: boolean;
  unlockedAt?: number; // Unix ms
  rewardCoins: number;
  rewardGems: number;
  rewardSkinId?: string;
}

// Simplified achievement for storage (unlocked achievements only)
export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
}

export interface SeasonPassProgress {
  seasonId: string;
  isPremium: boolean;
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export interface DailyChallenge {
  date: string; // YYYY-MM-DD
  objective: string;
  target: number;
  current: number;
  completed: boolean;
  rewardCoins: number;
  rewardGems: number;
}

export interface ProgressStore {
  achievements: Achievement[];
  /** Achievement IDs unlocked in the most recent game — shown on GameOverScreen */
  newlyUnlockedIds: string[];
  seasonPass: SeasonPassProgress | null;
  dailyChallenge: DailyChallenge | null;
  ghostRunData: GhostRunData | null;

  // Actions
  unlockAchievement: (id: string) => void;
  setAchievements: (achievements: Achievement[]) => void;
  setNewlyUnlocked: (ids: string[]) => void;
  updateSeasonPass: (data: SeasonPassProgress) => void;
  setDailyChallenge: (challenge: DailyChallenge) => void;
  updateDailyChallengeProgress: (amount: number) => void;
  saveGhostRun: (data: GhostRunData) => void;
}

export interface GhostRunData {
  score: number;
  frames: Array<{x: number; y: number; angle: number; timestamp: number}>;
  capturedAt: number;
}

export const useProgressStore = create<ProgressStore>((set) => ({
  achievements: [],
  newlyUnlockedIds: [],
  seasonPass: null,
  dailyChallenge: null,
  ghostRunData: null,

  unlockAchievement: id =>
    set(state => ({
      achievements: state.achievements.map(a =>
        a.id === id && !a.unlocked ? {...a, unlocked: true, unlockedAt: Date.now()} : a,
      ),
    })),

  setAchievements: achievements => set({achievements}),
  setNewlyUnlocked: ids => set({newlyUnlockedIds: ids}),

  updateSeasonPass: data => set({seasonPass: data}),

  setDailyChallenge: challenge => set({dailyChallenge: challenge}),

  updateDailyChallengeProgress: amount =>
    set(state => {
      if (!state.dailyChallenge) return state;
      const current = Math.min(state.dailyChallenge.current + amount, state.dailyChallenge.target);
      const completed = current >= state.dailyChallenge.target;
      return {
        dailyChallenge: {...state.dailyChallenge, current, completed},
      };
    }),

  saveGhostRun: data => set({ghostRunData: data}),
}));
