/**
 * Sky Pulse — useNetwork hook
 */

import {useEffect, useState} from 'react';
import NetInfo, {type NetInfoState} from '@react-native-community/netinfo';

export function useNetwork() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsConnected(state.isConnected ?? true);
    });

    // Check current state
    NetInfo.fetch().then(state => setIsConnected(state.isConnected ?? true));

    return unsubscribe;
  }, []);

  return {isConnected};
}
