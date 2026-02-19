/**
 * Sky Pulse — SettingsStore unit tests
 *
 * Covers: toggles, language, ATT, consent, graphics quality
 */

import {act} from '@testing-library/react-native';
import {useSettingsStore} from '../../src/store/settingsSlice';

beforeEach(() => {
  act(() => {
    useSettingsStore.setState({
      soundEnabled: true,
      musicEnabled: true,
      hapticsEnabled: true,
      notificationsEnabled: false,
      language: 'en',
      attGranted: null,
      consentObtained: false,
      highQuality: true,
    });
  });
});

describe('initial state', () => {
  it('sound is on by default', () => {
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });

  it('music is on by default', () => {
    expect(useSettingsStore.getState().musicEnabled).toBe(true);
  });

  it('haptics are on by default', () => {
    expect(useSettingsStore.getState().hapticsEnabled).toBe(true);
  });

  it('notifications are off by default', () => {
    expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
  });

  it('language defaults to en', () => {
    expect(useSettingsStore.getState().language).toBe('en');
  });

  it('ATT status is null (not prompted)', () => {
    expect(useSettingsStore.getState().attGranted).toBeNull();
  });

  it('consent not obtained by default', () => {
    expect(useSettingsStore.getState().consentObtained).toBe(false);
  });

  it('high quality graphics on by default', () => {
    expect(useSettingsStore.getState().highQuality).toBe(true);
  });
});

describe('toggleSound', () => {
  it('turns sound off when on', () => {
    act(() => useSettingsStore.getState().toggleSound());
    expect(useSettingsStore.getState().soundEnabled).toBe(false);
  });

  it('turns sound back on after two toggles', () => {
    act(() => {
      useSettingsStore.getState().toggleSound();
      useSettingsStore.getState().toggleSound();
    });
    expect(useSettingsStore.getState().soundEnabled).toBe(true);
  });
});

describe('toggleMusic', () => {
  it('turns music off when on', () => {
    act(() => useSettingsStore.getState().toggleMusic());
    expect(useSettingsStore.getState().musicEnabled).toBe(false);
  });

  it('restores music after double toggle', () => {
    act(() => {
      useSettingsStore.getState().toggleMusic();
      useSettingsStore.getState().toggleMusic();
    });
    expect(useSettingsStore.getState().musicEnabled).toBe(true);
  });
});

describe('toggleHaptics', () => {
  it('turns haptics off', () => {
    act(() => useSettingsStore.getState().toggleHaptics());
    expect(useSettingsStore.getState().hapticsEnabled).toBe(false);
  });

  it('toggles independently from sound and music', () => {
    act(() => useSettingsStore.getState().toggleHaptics());
    const s = useSettingsStore.getState();
    expect(s.hapticsEnabled).toBe(false);
    expect(s.soundEnabled).toBe(true);
    expect(s.musicEnabled).toBe(true);
  });
});

describe('setNotifications', () => {
  it('enables notifications', () => {
    act(() => useSettingsStore.getState().setNotifications(true));
    expect(useSettingsStore.getState().notificationsEnabled).toBe(true);
  });

  it('disables notifications', () => {
    act(() => {
      useSettingsStore.getState().setNotifications(true);
      useSettingsStore.getState().setNotifications(false);
    });
    expect(useSettingsStore.getState().notificationsEnabled).toBe(false);
  });
});

describe('setLanguage', () => {
  it('changes language to hi', () => {
    act(() => useSettingsStore.getState().setLanguage('hi'));
    expect(useSettingsStore.getState().language).toBe('hi');
  });

  it('changes language to id (Indonesian)', () => {
    act(() => useSettingsStore.getState().setLanguage('id'));
    expect(useSettingsStore.getState().language).toBe('id');
  });
});

describe('ATT & GDPR consent', () => {
  it('setATTGranted stores true', () => {
    act(() => useSettingsStore.getState().setATTGranted(true));
    expect(useSettingsStore.getState().attGranted).toBe(true);
  });

  it('setATTGranted stores false (denied)', () => {
    act(() => useSettingsStore.getState().setATTGranted(false));
    expect(useSettingsStore.getState().attGranted).toBe(false);
  });

  it('setConsentObtained marks consent as obtained', () => {
    act(() => useSettingsStore.getState().setConsentObtained(true));
    expect(useSettingsStore.getState().consentObtained).toBe(true);
  });

  it('setConsentObtained can be revoked (false)', () => {
    act(() => {
      useSettingsStore.getState().setConsentObtained(true);
      useSettingsStore.getState().setConsentObtained(false);
    });
    expect(useSettingsStore.getState().consentObtained).toBe(false);
  });
});

describe('graphics quality', () => {
  it('setHighQuality disables high quality mode', () => {
    act(() => useSettingsStore.getState().setHighQuality(false));
    expect(useSettingsStore.getState().highQuality).toBe(false);
  });

  it('setHighQuality re-enables high quality mode', () => {
    act(() => {
      useSettingsStore.getState().setHighQuality(false);
      useSettingsStore.getState().setHighQuality(true);
    });
    expect(useSettingsStore.getState().highQuality).toBe(true);
  });
});
