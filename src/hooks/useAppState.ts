/**
 * Sky Pulse — useAppState hook
 *
 * Handles foreground/background transitions.
 */

import {useEffect, useRef} from 'react';
import {AppState, type AppStateStatus} from 'react-native';
import {AudioService} from '@/services/AudioService';

export function useAppState(
  onForeground?: () => void,
  onBackground?: () => void,
) {
  const appState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', nextState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextState === 'active'
      ) {
        AudioService.resumeMusic();
        onForeground?.();
      } else if (nextState.match(/inactive|background/)) {
        AudioService.pauseMusic();
        onBackground?.();
      }
      appState.current = nextState;
    });

    return () => sub.remove();
  }, [onForeground, onBackground]);
}
