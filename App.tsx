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
import {IAPService, IAP_SKUS} from '@/services/IAPService';
import {StorageService} from '@/services/StorageService';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore} from '@/store/progressSlice';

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
      // Initialize IAP connection and listen for purchase events
      await IAPService.init();
      IAPService.setupListeners(
        async purchase => {
          const player = usePlayerStore.getState();
          const {productId} = purchase;

          switch (productId) {
            case IAP_SKUS.REMOVE_ADS:
              player.setRemoveAds(true);
              await StorageService.setRemoveAds(true);
              break;
            case IAP_SKUS.ZEN_MODE:
              player.setZenMode(true);
              await StorageService.setZenMode(true);
              break;
            case IAP_SKUS.STARTER_PACK:
              player.setStarterPackPurchased(true);
              player.addGems(50);
              player.unlockSkin('skin_pioneer');
              await StorageService.setStarterPack(true);
              await StorageService.setGems(usePlayerStore.getState().gems);
              await StorageService.addOwnedSkin('skin_pioneer');
              break;
            case IAP_SKUS.GEM_PACK_SMALL:
              player.addGems(50);
              await StorageService.setGems(usePlayerStore.getState().gems);
              break;
            case IAP_SKUS.GEM_PACK_MEDIUM:
              player.addGems(250);
              await StorageService.setGems(usePlayerStore.getState().gems);
              break;
            case IAP_SKUS.GEM_PACK_LARGE:
              player.addGems(1000);
              await StorageService.setGems(usePlayerStore.getState().gems);
              break;
            case IAP_SKUS.SEASON_PASS: {
              const progress = useProgressStore.getState();
              if (progress.seasonPass) {
                progress.updateSeasonPass({...progress.seasonPass, isPremium: true});
              }
              break;
            }
          }

          AnalyticsService.trackPurchase({productId, price: 0, currency: 'USD'});
          player.setPurchaseResult({productId, success: true});
        },
        error => {
          console.error('[IAP] Purchase error:', error);
        },
      );
    };

    bootstrap().catch(console.error);

    return () => {
      IAPService.removeListeners();
    };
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
