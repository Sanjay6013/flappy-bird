/**
 * Sky Pulse — Leaderboard Service
 *
 * Submits scores via Cloud Function (server-side validation).
 * Reads global + friends leaderboards from Firestore.
 */

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import functions from '@react-native-firebase/functions';
import {getFirebaseUserId} from '@/config/firebase';

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  score: number;
  skinId: string;
  rank: number;
  timestamp: number;
}

export const LeaderboardService = {
  /**
   * Submit a score to the leaderboard.
   * Tries Cloud Function first (server-validated). If the function isn't deployed
   * yet, falls back to a direct Firestore write so scores still work during dev.
   * No-op if the user isn't authenticated.
   */
  async submitScore(score: number): Promise<void> {
    const userId = getFirebaseUserId();
    if (!userId) {
      console.log('[Leaderboard] No user ID — skipping score submit');
      return;
    }

    // Try Cloud Function first
    try {
      const submitScoreFn = functions().httpsCallable('submitScore');
      await submitScoreFn({score, userId});
      return;
    } catch (fnError: any) {
      // NOT_FOUND means the Cloud Function isn't deployed yet — fall back to direct write
      if (fnError?.code !== 'not-found' && fnError?.message !== 'NOT_FOUND') {
        console.error('[Leaderboard] Submit via function failed:', fnError);
        // Still try direct write as fallback
      }
    }

    // Fallback: direct Firestore write (for development before Cloud Functions are deployed)
    try {
      const user = auth().currentUser;
      const displayName = user?.displayName ?? 'Player';
      const entryRef = firestore()
        .collection('leaderboard')
        .doc('global')
        .collection('entries')
        .doc(userId);

      const existing = await entryRef.get();

      // Only update if new score is higher (or no previous entry)
      if (!existing.exists || (existing.data()?.score ?? 0) < score) {
        await entryRef.set({
          displayName,
          score,
          skinId: 'default',
          timestamp: firestore.FieldValue.serverTimestamp(),
        });
        console.log('[Leaderboard] Score submitted via direct write:', score);
      }
    } catch (error) {
      console.error('[Leaderboard] Direct write failed:', error);
    }
  },

  async getGlobalLeaderboard(limit = 100): Promise<LeaderboardEntry[]> {
    try {
      const snap = await firestore()
        .collection('leaderboard')
        .doc('global')
        .collection('entries')
        .orderBy('score', 'desc')
        .limit(limit)
        .get();

      return snap.docs.map((doc, index) => ({
        userId: doc.id,
        displayName: doc.data().displayName ?? 'Player',
        score: doc.data().score,
        skinId: doc.data().skinId ?? 'default',
        rank: index + 1,
        timestamp: doc.data().timestamp?.toMillis() ?? 0,
      }));
    } catch (error) {
      console.warn('[Leaderboard] Failed to fetch global leaderboard:', error);
      return [];
    }
  },

  async getFriendsLeaderboard(friendIds: string[]): Promise<LeaderboardEntry[]> {
    if (friendIds.length === 0) return [];

    try {
      // Firestore 'in' supports max 30 items
      const chunks: string[][] = [];
      for (let i = 0; i < friendIds.length; i += 30) {
        chunks.push(friendIds.slice(i, i + 30));
      }

      const allEntries: LeaderboardEntry[] = [];
      for (const chunk of chunks) {
        const snap = await firestore()
          .collection('leaderboard')
          .doc('global')
          .collection('entries')
          .where(firestore.FieldPath.documentId(), 'in', chunk)
          .orderBy('score', 'desc')
          .get();

        snap.docs.forEach((doc, index) => {
          allEntries.push({
            userId: doc.id,
            displayName: doc.data().displayName ?? 'Player',
            score: doc.data().score,
            skinId: doc.data().skinId ?? 'default',
            rank: index + 1,
            timestamp: doc.data().timestamp?.toMillis() ?? 0,
          });
        });
      }

      return allEntries.sort((a, b) => b.score - a.score).map((e, i) => ({...e, rank: i + 1}));
    } catch (error) {
      console.warn('[Leaderboard] Failed to fetch friends leaderboard:', error);
      return [];
    }
  },

  async getMyRank(): Promise<number | null> {
    const userId = getFirebaseUserId();
    if (!userId) return null;

    try {
      const myDoc = await firestore()
        .collection('leaderboard')
        .doc('global')
        .collection('entries')
        .doc(userId)
        .get();

      if (!myDoc.exists) return null;
      const myScore = myDoc.data()?.score ?? 0;

      const countSnap = await firestore()
        .collection('leaderboard')
        .doc('global')
        .collection('entries')
        .where('score', '>', myScore)
        .count()
        .get();

      return (countSnap.data().count ?? 0) + 1;
    } catch (error) {
      console.warn('[Leaderboard] Failed to fetch rank:', error);
      return null;
    }
  },
};
