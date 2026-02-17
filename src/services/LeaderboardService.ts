/**
 * Sky Pulse — Leaderboard Service
 *
 * Submits scores via Cloud Function (server-side validation).
 * Reads global + friends leaderboards from Firestore.
 */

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
  async submitScore(score: number): Promise<void> {
    const userId = getFirebaseUserId();
    if (!userId) return;

    try {
      const submitScore = functions().httpsCallable('submitScore');
      await submitScore({score, userId});
    } catch (error) {
      console.error('[Leaderboard] Submit failed:', error);
    }
  },

  async getGlobalLeaderboard(limit = 100): Promise<LeaderboardEntry[]> {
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
  },

  async getFriendsLeaderboard(friendIds: string[]): Promise<LeaderboardEntry[]> {
    if (friendIds.length === 0) return [];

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
  },

  async getMyRank(): Promise<number | null> {
    const userId = getFirebaseUserId();
    if (!userId) return null;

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
  },
};
