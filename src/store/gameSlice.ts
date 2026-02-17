/**
 * Sky Pulse — Game State Slice (Zustand)
 */

import {create} from 'zustand';

export type GamePhase =
  | 'idle'      // Not yet started — on splash/menu
  | 'countdown' // 3-2-1 countdown before first flap
  | 'playing'   // Active gameplay
  | 'paused'    // Game paused
  | 'dying'     // Death animation playing
  | 'dead';     // Game over screen visible

export interface GameStore {
  phase: GamePhase;
  score: number;
  bestScore: number;
  coinsThisRun: number;
  gemsThisRun: number;
  totalGamesPlayed: number;
  /** True if player used the rewarded-ad continue on this run */
  usedContinue: boolean;
  continuesLeft: number; // Max 1 per run
  /** Show rewarded ad CTA? */
  showContinueOffer: boolean;

  // Actions
  setPhase: (phase: GamePhase) => void;
  incrementScore: () => void;
  addCoins: (amount: number) => void;
  addGems: (amount: number) => void;
  onGameOver: () => void;
  onContinue: () => void;
  resetRun: () => void;
  setBestScore: (score: number) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  phase: 'idle',
  score: 0,
  bestScore: 0,
  coinsThisRun: 0,
  gemsThisRun: 0,
  totalGamesPlayed: 0,
  usedContinue: false,
  continuesLeft: 1,
  showContinueOffer: false,

  setPhase: phase => set({phase}),

  incrementScore: () =>
    set(state => {
      const next = state.score + 1;
      return {
        score: next,
        bestScore: next > state.bestScore ? next : state.bestScore,
      };
    }),

  addCoins: amount => set(state => ({coinsThisRun: state.coinsThisRun + amount})),
  addGems: amount => set(state => ({gemsThisRun: state.gemsThisRun + amount})),

  onGameOver: () =>
    set(state => ({
      phase: 'dying',
      totalGamesPlayed: state.totalGamesPlayed + 1,
      showContinueOffer: state.continuesLeft > 0 && !state.usedContinue,
    })),

  onContinue: () =>
    set({
      phase: 'playing',
      usedContinue: true,
      continuesLeft: 0,
      showContinueOffer: false,
    }),

  resetRun: () =>
    set({
      phase: 'idle',
      score: 0,
      coinsThisRun: 0,
      gemsThisRun: 0,
      usedContinue: false,
      continuesLeft: 1,
      showContinueOffer: false,
    }),

  setBestScore: bestScore => set({bestScore}),
}));
