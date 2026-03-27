/**
 * Sky Pulse — useNetwork hook
 *
 * Tracks network connectivity and connection type.
 */

import {useEffect, useState} from 'react';
import NetInfo, {type NetInfoState} from '@react-native-community/netinfo';

export function useNetwork() {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connectionType, setConnectionType] = useState<string>('unknown');

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsConnected(state.isConnected ?? false);
      setConnectionType(state.type ?? 'unknown');
    });

    // Check current state
    NetInfo.fetch().then(state => {
      setIsConnected(state.isConnected ?? false);
      setConnectionType(state.type ?? 'unknown');
    });

    return unsubscribe;
  }, []);

  return {isConnected, connectionType};
}
