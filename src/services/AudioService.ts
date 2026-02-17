/**
 * Sky Pulse — Audio Service
 *
 * Manages background music and sound effects via react-native-sound.
 */

import Sound from 'react-native-sound';

Sound.setCategory('Ambient');

interface SoundMap {
  [key: string]: Sound | null;
}

const sfxSounds: SoundMap = {};
let bgMusic: Sound | null = null;
let musicEnabled = true;
let soundEnabled = true;

const SFX_FILES: Record<string, string> = {
  flap: 'flap.wav',
  coin: 'coin.wav',
  crash: 'crash.wav',
  button_click: 'button_click.wav',
  score_milestone: 'score_milestone.wav',
  whoosh: 'whoosh.wav',
};

export const AudioService = {
  init(): void {
    // Pre-load all SFX
    for (const [key, file] of Object.entries(SFX_FILES)) {
      sfxSounds[key] = new Sound(file, Sound.MAIN_BUNDLE, err => {
        if (err) console.warn(`[Audio] Failed to load ${file}:`, err);
      });
    }
  },

  playMusic(track: 'menu' | 'game'): void {
    if (!musicEnabled) return;
    if (bgMusic) {
      bgMusic.stop();
      bgMusic.release();
    }
    const file = track === 'menu' ? 'menu_bg.mp3' : 'game_bg.mp3';
    bgMusic = new Sound(file, Sound.MAIN_BUNDLE, err => {
      if (err) {
        console.warn('[Audio] Failed to load music:', err);
        return;
      }
      bgMusic?.setNumberOfLoops(-1); // infinite loop
      bgMusic?.setVolume(0.4);
      bgMusic?.play();
    });
  },

  stopMusic(): void {
    bgMusic?.stop();
  },

  pauseMusic(): void {
    bgMusic?.pause();
  },

  resumeMusic(): void {
    if (musicEnabled) bgMusic?.play();
  },

  playSFX(key: keyof typeof SFX_FILES): void {
    if (!soundEnabled) return;
    const s = sfxSounds[key];
    if (!s) return;
    s.stop(() => {
      s.play(success => {
        if (!success) console.warn(`[Audio] SFX playback failed: ${key}`);
      });
    });
  },

  setMusicEnabled(enabled: boolean): void {
    musicEnabled = enabled;
    if (!enabled) bgMusic?.pause();
    else bgMusic?.play();
  },

  setSoundEnabled(enabled: boolean): void {
    soundEnabled = enabled;
  },

  release(): void {
    bgMusic?.stop();
    bgMusic?.release();
    bgMusic = null;
    for (const s of Object.values(sfxSounds)) {
      s?.release();
    }
  },
};
