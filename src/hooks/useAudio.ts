/**
 * Sky Pulse — useAudio hook
 */

import {useEffect} from 'react';
import {AudioService} from '@/services/AudioService';
import {useSettingsStore} from '@/store/settingsSlice';

export function useAudio() {
  const {soundEnabled, musicEnabled} = useSettingsStore();

  useEffect(() => {
    AudioService.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    AudioService.setMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  return {
    playSFX: AudioService.playSFX.bind(AudioService),
    playMusic: AudioService.playMusic.bind(AudioService),
    stopMusic: AudioService.stopMusic.bind(AudioService),
  };
}
