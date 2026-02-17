/**
 * Sky Pulse — IAP Service
 *
 * react-native-iap wrapper for all in-app purchases.
 * All purchases verified server-side via verifyPurchase Cloud Function.
 */

import {
  initConnection,
  getProducts,
  requestPurchase,
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  type Product,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';
import functions from '@react-native-firebase/functions';
import {Platform} from 'react-native';

// Product IDs — must match what's set up in App Store Connect / Google Play Console
export const IAP_SKUS = {
  REMOVE_ADS: 'com.skypulse.remove_ads',
  STARTER_PACK: 'com.skypulse.starter_pack',
  ZEN_MODE: 'com.skypulse.zen_mode',
  GEM_PACK_SMALL: 'com.skypulse.gems_small',   // $0.99
  GEM_PACK_MEDIUM: 'com.skypulse.gems_medium', // $3.99
  GEM_PACK_LARGE: 'com.skypulse.gems_large',   // $9.99
  SEASON_PASS: 'com.skypulse.season_pass',     // $3.99/8 weeks
} as const;

let purchaseUpdateSub: ReturnType<typeof purchaseUpdatedListener> | null = null;
let purchaseErrorSub: ReturnType<typeof purchaseErrorListener> | null = null;

export const IAPService = {
  async init(): Promise<void> {
    try {
      await initConnection();
    } catch (error) {
      console.error('[IAP] Init failed:', error);
    }
  },

  async getAvailableProducts(): Promise<Product[]> {
    const skus = Object.values(IAP_SKUS);
    return getProducts({skus});
  },

  setupListeners(
    onPurchaseSuccess: (purchase: Purchase) => void,
    onPurchaseError: (error: PurchaseError) => void,
  ): void {
    purchaseUpdateSub = purchaseUpdatedListener(async purchase => {
      // Server-side verification
      const verified = await IAPService.verifyPurchase(purchase);
      if (verified) {
        await finishTransaction({purchase});
        onPurchaseSuccess(purchase);
      }
    });

    purchaseErrorSub = purchaseErrorListener(onPurchaseError);
  },

  async purchase(sku: string): Promise<void> {
    await requestPurchase({sku});
  },

  async verifyPurchase(purchase: Purchase): Promise<boolean> {
    try {
      const verify = functions().httpsCallable('verifyPurchase');
      const result = await verify({
        productId: purchase.productId,
        purchaseToken: Platform.OS === 'android'
          ? purchase.purchaseToken
          : purchase.transactionReceipt,
        platform: Platform.OS,
      });
      return (result.data as {valid: boolean}).valid;
    } catch (error) {
      console.error('[IAP] Verify failed:', error);
      return false;
    }
  },

  removeListeners(): void {
    purchaseUpdateSub?.remove();
    purchaseErrorSub?.remove();
    purchaseUpdateSub = null;
    purchaseErrorSub = null;
  },
};
