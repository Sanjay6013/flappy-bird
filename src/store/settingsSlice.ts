/**
 * Sky Pulse — Settings Slice (Zustand)
 */

import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {DifficultyLevel} from '@/game/constants/GameConfig';
import type {ColorVisionMode} from '@/utils/accessibility';

export interface SettingsStore {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  language: string;
  /** iOS ATT consent status */
  attGranted: boolean | null; // null = not yet prompted
  /** GDPR/UMP consent obtained */
  consentObtained: boolean;
  /** High-quality graphics mode */
  highQuality: boolean;
  /** Player-selected difficulty level */
  difficulty: DifficultyLevel;
  /** Color vision accessibility mode */
  colorVisionMode: ColorVisionMode;

  // Actions
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleHaptics: () => void;
  setNotifications: (enabled: boolean) => void;
  setLanguage: (lang: string) => void;
  setATTGranted: (granted: boolean) => void;
  setConsentObtained: (obtained: boolean) => void;
  setHighQuality: (hq: boolean) => void;
  setDifficulty: (level: DifficultyLevel) => Promise<void>;
  loadDifficulty: () => Promise<void>;
  setColorVisionMode: (mode: ColorVisionMode) => Promise<void>;
  loadColorVisionMode: () => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>(set => ({
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  notificationsEnabled: false,
  language: 'en',
  attGranted: null,
  consentObtained: false,
  highQuality: true,
  difficulty: 'normal',
  colorVisionMode: 'normal',

  toggleSound: () => set(s => ({soundEnabled: !s.soundEnabled})),
  toggleMusic: () => set(s => ({musicEnabled: !s.musicEnabled})),
  toggleHaptics: () => set(s => ({hapticsEnabled: !s.hapticsEnabled})),
  setNotifications: enabled => set({notificationsEnabled: enabled}),
  setLanguage: language => set({language}),
  setATTGranted: attGranted => set({attGranted}),
  setConsentObtained: consentObtained => set({consentObtained}),
  setHighQuality: highQuality => set({highQuality}),
  setDifficulty: async level => {
    set({difficulty: level});
    await AsyncStorage.setItem('@sky_pulse_difficulty', level);
  },
  loadDifficulty: async () => {
    const saved = await AsyncStorage.getItem('@sky_pulse_difficulty');
    if (saved === 'easy' || saved === 'normal' || saved === 'hard') {
      set({difficulty: saved});
    }
  },
  setColorVisionMode: async mode => {
    set({colorVisionMode: mode});
    await AsyncStorage.setItem('@sky_pulse_color_vision_mode', mode);
  },
  loadColorVisionMode: async () => {
    const saved = await AsyncStorage.getItem('@sky_pulse_color_vision_mode');
    if (
      saved === 'normal' ||
      saved === 'deuteranopia' ||
      saved === 'protanopia' ||
      saved === 'tritanopia'
    ) {
      set({colorVisionMode: saved});
    }
  },
}));
