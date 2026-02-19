/**
 * Sky Pulse — Firebase Initialization
 *
 * react-native-firebase auto-initializes from google-services.json (Android)
 * and GoogleService-Info.plist (iOS). This module handles any additional
 * setup and exports commonly used Firebase instances.
 */

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import crashlytics from '@react-native-firebase/crashlytics';
import analytics from '@react-native-firebase/analytics';

let initialized = false;

export async function initFirebase(): Promise<void> {
  if (initialized) return;

  try {
    // Enable Crashlytics in production
    await crashlytics().setCrashlyticsCollectionEnabled(!__DEV__);

    // Enable Analytics data collection
    await analytics().setAnalyticsCollectionEnabled(true);

    initialized = true;
  } catch (error) {
    // Non-fatal — app works without Firebase analytics/crashlytics
    console.error('[Firebase] Core init failed:', error);
  }

  // Sign in anonymously — kept separate so an auth failure never blocks the app
  // (Anonymous sign-in requires the provider to be enabled in Firebase console)
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      await auth().signInAnonymously();
    }
  } catch (error) {
    // Expected to fail until Anonymous auth is enabled in Firebase console.
    // App degrades gracefully: local gameplay works, leaderboard/cloud features disabled.
    console.warn('[Firebase] Anonymous sign-in failed (enable it in Firebase console):', error);
  }
}

export function getFirebaseUserId(): string | null {
  return auth().currentUser?.uid ?? null;
}

export {auth, firestore, crashlytics, analytics};
