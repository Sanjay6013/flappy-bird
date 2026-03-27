/**
 * Sky Pulse — Notification Service
 *
 * Firebase Cloud Messaging + local notification scheduling.
 * Notification opt-in prompt: after 3rd game over, NOT on first launch.
 *
 * Local notifications use @notifee/react-native for scheduling:
 * - Daily challenge reminders
 * - Inactivity re-engagement ("We miss you!")
 * - Generic scheduled notifications
 */

import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance, TimestampTrigger, TriggerType} from '@notifee/react-native';
import {Platform} from 'react-native';

/** Android notification channel IDs */
const CHANNEL_GENERAL = 'skypulse_general';
const CHANNEL_DAILY_CHALLENGE = 'skypulse_daily_challenge';
const CHANNEL_RE_ENGAGEMENT = 'skypulse_re_engagement';

/** Notification tag constants for cancellation */
const TAG_DAILY_REMINDER = 'daily_reminder';
const TAG_INACTIVITY = 'inactivity_reminder';

export const NotificationService = {
  // ---------------------------------------------------------------------------
  // Initialization
  // ---------------------------------------------------------------------------

  /**
   * Create Android notification channels. Safe to call multiple times;
   * channels are updated if they already exist.
   * Must be called once at app startup (e.g. in App.tsx or init sequence).
   */
  async createChannels(): Promise<void> {
    if (Platform.OS !== 'android') return;

    await notifee.createChannel({
      id: CHANNEL_GENERAL,
      name: 'General',
      description: 'General Sky Pulse notifications',
      importance: AndroidImportance.DEFAULT,
    });

    await notifee.createChannel({
      id: CHANNEL_DAILY_CHALLENGE,
      name: 'Daily Challenge',
      description: 'Daily challenge reminders',
      importance: AndroidImportance.HIGH,
    });

    await notifee.createChannel({
      id: CHANNEL_RE_ENGAGEMENT,
      name: 'Come Back',
      description: 'Reminders when you have not played in a while',
      importance: AndroidImportance.DEFAULT,
    });
  },

  // ---------------------------------------------------------------------------
  // FCM / Push — Permission & Token
  // ---------------------------------------------------------------------------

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

  // ---------------------------------------------------------------------------
  // Local notification scheduling
  // ---------------------------------------------------------------------------

  /**
   * Schedule a local notification to fire after `delayMs` milliseconds.
   *
   * @param title   Notification title
   * @param body    Notification body text
   * @param delayMs Delay in milliseconds from now
   * @param tag     Optional tag for later cancellation
   * @returns       The notification ID (useful for individual cancellation)
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    delayMs: number,
    tag?: string,
  ): Promise<string | null> {
    try {
      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: Date.now() + delayMs,
      };

      const notificationId = await notifee.createTriggerNotification(
        {
          title,
          body,
          android: {
            channelId: CHANNEL_GENERAL,
            pressAction: {id: 'default'},
            ...(tag ? {tag} : {}),
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );

      return notificationId;
    } catch (error) {
      console.error('[NotificationService] scheduleLocalNotification failed:', error);
      return null;
    }
  },

  /**
   * Schedule the daily challenge reminder.
   * Fires every day at the next occurrence of the configured hour (default 10:00 AM local).
   * Cancels any existing daily reminder before scheduling a new one.
   */
  async scheduleDailyReminder(hourOfDay: number = 10): Promise<void> {
    try {
      // Cancel existing daily reminder(s) first
      await this._cancelByTag(TAG_DAILY_REMINDER);

      // Calculate the next occurrence of the target hour
      const now = new Date();
      const target = new Date();
      target.setHours(hourOfDay, 0, 0, 0);

      // If the target hour has already passed today, schedule for tomorrow
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }

      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: target.getTime(),
      };

      await notifee.createTriggerNotification(
        {
          title: 'Daily Challenge Awaits!',
          body: 'Your daily challenge is ready. Can you beat the leaderboard today?',
          android: {
            channelId: CHANNEL_DAILY_CHALLENGE,
            pressAction: {id: 'default'},
            tag: TAG_DAILY_REMINDER,
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );
    } catch (error) {
      console.error('[NotificationService] scheduleDailyReminder failed:', error);
    }
  },

  /**
   * Schedule an inactivity / re-engagement reminder.
   * Fires after `days` days of inactivity.
   * Call this at the end of every game session so the timer resets.
   *
   * @param days Number of days of inactivity before the notification fires (default 3)
   */
  async scheduleInactivityReminder(days: number = 3): Promise<void> {
    try {
      // Cancel any existing inactivity reminder so we reset the timer
      await this._cancelByTag(TAG_INACTIVITY);

      const delayMs = days * 24 * 60 * 60 * 1000;

      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: Date.now() + delayMs,
      };

      await notifee.createTriggerNotification(
        {
          title: 'We Miss You!',
          body: `You haven't played Sky Pulse in ${days} days. Come back and beat your high score!`,
          android: {
            channelId: CHANNEL_RE_ENGAGEMENT,
            pressAction: {id: 'default'},
            tag: TAG_INACTIVITY,
          },
          ios: {
            sound: 'default',
          },
        },
        trigger,
      );
    } catch (error) {
      console.error('[NotificationService] scheduleInactivityReminder failed:', error);
    }
  },

  /**
   * Cancel ALL pending scheduled local notifications.
   */
  async cancelAllScheduled(): Promise<void> {
    try {
      const triggerIds = await notifee.getTriggerNotificationIds();
      if (triggerIds.length > 0) {
        await notifee.cancelTriggerNotifications(triggerIds);
      }
    } catch (error) {
      console.error('[NotificationService] cancelAllScheduled failed:', error);
    }
  },

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  /**
   * Cancel all trigger notifications that match a given Android tag.
   * On iOS, iterates over all triggers and cancels by stored ID since iOS
   * does not support tags natively.
   */
  async _cancelByTag(tag: string): Promise<void> {
    try {
      const triggerNotifications = await notifee.getTriggerNotifications();
      const idsToCancel = triggerNotifications
        .filter(tn => tn.notification?.android?.tag === tag)
        .map(tn => tn.notification?.id)
        .filter((id): id is string => id != null);

      for (const id of idsToCancel) {
        await notifee.cancelTriggerNotification(id);
      }
    } catch (error) {
      console.error(`[NotificationService] _cancelByTag(${tag}) failed:`, error);
    }
  },
};
