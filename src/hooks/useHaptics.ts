/**
 * Sky Pulse — useHaptics hook
 */

import {useCallback} from 'react';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import {useSettingsStore} from '@/store/settingsSlice';

export function useHaptics() {
  const hapticsEnabled = useSettingsStore(s => s.hapticsEnabled);

  const trigger = useCallback(
    (type: 'flap' | 'coin' | 'milestone' | 'death') => {
      if (!hapticsEnabled) return;

      const options = {enableVibrateFallback: true, ignoreAndroidSystemSettings: false};

      switch (type) {
        case 'flap':
          ReactNativeHapticFeedback.trigger('impactLight', options);
          break;
        case 'coin':
          ReactNativeHapticFeedback.trigger('impactMedium', options);
          break;
        case 'milestone':
          ReactNativeHapticFeedback.trigger('notificationSuccess', options);
          break;
        case 'death':
          ReactNativeHapticFeedback.trigger('notificationError', options);
          break;
      }
    },
    [hapticsEnabled],
  );

  return {triggerHaptic: trigger};
}
