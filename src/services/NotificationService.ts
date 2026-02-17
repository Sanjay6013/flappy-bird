/**
 * Sky Pulse — Notification Service
 *
 * Firebase Cloud Messaging + local notification scheduling.
 * Notification opt-in prompt: after 3rd game over, NOT on first launch.
 */

import messaging from '@react-native-firebase/messaging';
import {Platform} from 'react-native';

export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      // Android 13+ requires POST_NOTIFICATIONS permission
      const authStatus = await messaging().requestPermission();
      return (
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL
      );
    }

    // iOS
    const authStatus = await messaging().requestPermission({
      alert: true,
      badge: true,
      sound: true,
    });

    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  },

  async getFCMToken(): Promise<string | null> {
    try {
      return await messaging().getToken();
    } catch {
      return null;
    }
  },

  async saveFCMToken(token: string): Promise<void> {
    const {getFirebaseUserId, firestore} = require('@/config/firebase');
    const userId = getFirebaseUserId();
    if (!userId) return;

    await firestore()
      .collection('users')
      .doc(userId)
      .update({fcmToken: token, fcmUpdatedAt: new Date()});
  },

  onMessage(handler: (message: {title?: string; body?: string}) => void): () => void {
    return messaging().onMessage(async remoteMessage => {
      handler({
        title: remoteMessage.notification?.title,
        body: remoteMessage.notification?.body,
      });
    });
  },
};
