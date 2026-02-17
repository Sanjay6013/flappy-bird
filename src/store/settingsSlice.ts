/**
 * Sky Pulse — Settings Slice (Zustand)
 */

import {create} from 'zustand';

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

  // Actions
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleHaptics: () => void;
  setNotifications: (enabled: boolean) => void;
  setLanguage: (lang: string) => void;
  setATTGranted: (granted: boolean) => void;
  setConsentObtained: (obtained: boolean) => void;
  setHighQuality: (hq: boolean) => void;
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

  toggleSound: () => set(s => ({soundEnabled: !s.soundEnabled})),
  toggleMusic: () => set(s => ({musicEnabled: !s.musicEnabled})),
  toggleHaptics: () => set(s => ({hapticsEnabled: !s.hapticsEnabled})),
  setNotifications: enabled => set({notificationsEnabled: enabled}),
  setLanguage: language => set({language}),
  setATTGranted: attGranted => set({attGranted}),
  setConsentObtained: consentObtained => set({consentObtained}),
  setHighQuality: highQuality => set({highQuality}),
}));
