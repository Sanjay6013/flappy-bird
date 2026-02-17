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
  seasonPass: SeasonPassProgress | null;
  dailyChallenge: DailyChallenge | null;
  ghostRunData: GhostRunData | null;
  deathClipBuffer: DeathFrame[]; // last 300 frames (5s @ 60fps)

  // Actions
  unlockAchievement: (id: string) => void;
  updateSeasonPass: (data: SeasonPassProgress) => void;
  setDailyChallenge: (challenge: DailyChallenge) => void;
  updateDailyChallengeProgress: (amount: number) => void;
  saveGhostRun: (data: GhostRunData) => void;
  pushDeathFrame: (frame: DeathFrame) => void;
  clearDeathClip: () => void;
}

export interface GhostRunData {
  score: number;
  frames: Array<{x: number; y: number; angle: number; timestamp: number}>;
  capturedAt: number;
}

export interface DeathFrame {
  birdX: number;
  birdY: number;
  birdAngle: number;
  obstaclePositions: Array<{id: string; x: number; y: number}>;
  timestamp: number;
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  achievements: [],
  seasonPass: null,
  dailyChallenge: null,
  ghostRunData: null,
  deathClipBuffer: [],

  unlockAchievement: id =>
    set(state => ({
      achievements: state.achievements.map(a =>
        a.id === id && !a.unlocked
          ? {...a, unlocked: true, unlockedAt: Date.now()}
          : a,
      ),
    })),

  updateSeasonPass: data => set({seasonPass: data}),

  setDailyChallenge: challenge => set({dailyChallenge: challenge}),

  updateDailyChallengeProgress: amount =>
    set(state => {
      if (!state.dailyChallenge) return state;
      const current = Math.min(
        state.dailyChallenge.current + amount,
        state.dailyChallenge.target,
      );
      const completed = current >= state.dailyChallenge.target;
      return {
        dailyChallenge: {...state.dailyChallenge, current, completed},
      };
    }),

  saveGhostRun: data => set({ghostRunData: data}),

  pushDeathFrame: frame =>
    set(state => {
      const buffer = [...state.deathClipBuffer, frame];
      // Keep max 300 frames (5s @ 60fps)
      return {deathClipBuffer: buffer.slice(-300)};
    }),

  clearDeathClip: () => set({deathClipBuffer: []}),
}));
