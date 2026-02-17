/**
 * Sky Pulse — Root App Component
 */

import React, {useEffect} from 'react';
import {StatusBar, Platform} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppNavigator} from '@/navigation/AppNavigator';
import {initFirebase} from '@/config/firebase';
import {initRemoteConfig} from '@/config/remoteConfig';
import {AudioService} from '@/services/AudioService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {SecurityService} from '@/services/SecurityService';

const App: React.FC = () => {
  useEffect(() => {
    const bootstrap = async () => {
      // Initialize Firebase first — all other services depend on it
      await initFirebase();
      // Pull Remote Config so game constants are up to date
      await initRemoteConfig();
      // Boot audio engine (loads assets in background)
      AudioService.init();
      // Start analytics session
      AnalyticsService.init();
      // Start freeRASP security checks
      SecurityService.init();
    };

    bootstrap().catch(console.error);
  }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent={Platform.OS === 'android'}
        />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
