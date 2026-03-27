/**
 * Sky Pulse — useAudio hook
 *
 * Provides audio controls that respect user settings.
 */

import {useEffect, useCallback} from 'react';
import {AudioService} from '@/services/AudioService';
import {useSettingsStore} from '@/store/settingsSlice';

export function useAudio() {
  const {soundEnabled, musicEnabled} = useSettingsStore();

  useEffect(() => {
    AudioService.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    AudioService.setMusicEnabled(musicEnabled);
    if (!musicEnabled) {
      AudioService.stopMusic();
    }
  }, [musicEnabled]);

  const playSFX = useCallback(
    (name: string) => {
      if (soundEnabled) {
        AudioService.playSFX(name);
      }
    },
    [soundEnabled],
  );

  const playMusic = useCallback(
    (name: 'menu' | 'game') => {
      if (musicEnabled) {
        AudioService.playMusic(name);
      }
    },
    [musicEnabled],
  );

  const stopMusic = useCallback(() => {
    AudioService.stopMusic();
  }, []);

  return {playSFX, playMusic, stopMusic, soundEnabled, musicEnabled};
}
