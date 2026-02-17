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

    // Sign in anonymously if no user session exists
    const currentUser = auth().currentUser;
    if (!currentUser) {
      await auth().signInAnonymously();
    }

    initialized = true;
  } catch (error) {
    console.error('[Firebase] Init failed:', error);
    throw error;
  }
}

export function getFirebaseUserId(): string | null {
  return auth().currentUser?.uid ?? null;
}

export {auth, firestore, crashlytics, analytics};
