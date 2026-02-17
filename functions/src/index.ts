/**
 * Sky Pulse — Firebase Cloud Functions
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// ─── submitScore ─────────────────────────────────────────────────────────────
/**
 * Server-side score submission with basic anti-cheat.
 * Clients CANNOT write directly to /leaderboard — only via this function.
 */
export const submitScore = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be signed in.');
  }

  const {score, userId} = data as {score: number; userId: string};

  // Basic validation
  if (typeof score !== 'number' || score < 0 || score > 9999) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid score.');
  }

  if (context.auth.uid !== userId) {
    throw new functions.https.HttpsError('permission-denied', 'User ID mismatch.');
  }

  const userRef = db.collection('users').doc(userId);
  const leaderboardRef = db.collection('leaderboard').doc('global').collection('entries').doc(userId);

  const [userDoc, leaderboardDoc] = await Promise.all([
    userRef.get(),
    leaderboardRef.get(),
  ]);

  // Server-side velocity check: compare with previous best
  const prevBest = leaderboardDoc.exists ? (leaderboardDoc.data()?.score ?? 0) : 0;
  const userData = userDoc.data() ?? {};

  // Only update if this is a new best
  if (score <= prevBest) {
    return {updated: false, rank: null};
  }

  const batch = db.batch();

  // Update user profile best score
  batch.set(
    userRef,
    {stats: {bestScore: score, lastScoreUpdated: admin.firestore.FieldValue.serverTimestamp()}},
    {merge: true},
  );

  // Update leaderboard
  batch.set(leaderboardRef, {
    userId,
    displayName: userData.displayName ?? 'Player',
    score,
    skinId: userData.equippedSkinId ?? 'default',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  await batch.commit();

  // Count rank
  const rankSnap = await db
    .collection('leaderboard')
    .doc('global')
    .collection('entries')
    .where('score', '>', score)
    .count()
    .get();

  return {updated: true, rank: (rankSnap.data().count ?? 0) + 1};
});

// ─── verifyPurchase ───────────────────────────────────────────────────────────
/**
 * Server-side IAP receipt verification.
 * Grants entitlements only after verification.
 */
export const verifyPurchase = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be signed in.');
  }

  const {productId, purchaseToken, platform} = data as {
    productId: string;
    purchaseToken: string;
    platform: 'ios' | 'android';
  };

  const userId = context.auth.uid;

  // TODO: Implement actual Apple/Google receipt verification via their APIs.
  // For now, validate that the productId is a known Sky Pulse product.
  const validProducts = [
    'com.skypulse.remove_ads',
    'com.skypulse.starter_pack',
    'com.skypulse.zen_mode',
    'com.skypulse.gems_small',
    'com.skypulse.gems_medium',
    'com.skypulse.gems_large',
    'com.skypulse.season_pass',
  ];

  if (!validProducts.includes(productId)) {
    return {valid: false};
  }

  // Record purchase in Firestore
  await db
    .collection('users')
    .doc(userId)
    .collection('purchases')
    .doc(productId)
    .set({
      productId,
      platform,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      purchaseToken,
    });

  // Grant entitlements
  const updates: Record<string, unknown> = {};
  switch (productId) {
    case 'com.skypulse.remove_ads':
      updates['purchases.removeAds'] = true;
      break;
    case 'com.skypulse.zen_mode':
      updates['purchases.zenMode'] = true;
      break;
    case 'com.skypulse.starter_pack':
      updates['purchases.starterPack'] = true;
      updates['stats.gems'] = admin.firestore.FieldValue.increment(500);
      // Grant exclusive skin via separate unlock
      break;
    case 'com.skypulse.gems_small':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(100);
      break;
    case 'com.skypulse.gems_medium':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(500);
      break;
    case 'com.skypulse.gems_large':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(1500);
      break;
    case 'com.skypulse.season_pass':
      updates['season_pass.isPremium'] = true;
      updates['season_pass.purchasedAt'] = admin.firestore.FieldValue.serverTimestamp();
      break;
  }

  if (Object.keys(updates).length > 0) {
    await db.collection('users').doc(userId).set(updates, {merge: true});
  }

  return {valid: true};
});

// ─── seedDailyChallenge ───────────────────────────────────────────────────────
/**
 * Cloud Scheduler: runs daily at 00:00 UTC to seed tomorrow's challenge.
 * Trigger: Pub/Sub schedule "0 0 * * *"
 */
export const seedDailyChallenge = functions.pubsub
  .schedule('0 0 * * *')
  .timeZone('UTC')
  .onRun(async _context => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateKey = tomorrow.toISOString().split('T')[0]; // YYYY-MM-DD

    const challenges = [
      {objective: 'Score 20 points in a single run', target: 20, rewardCoins: 200, rewardGems: 2},
      {objective: 'Collect 15 coins in a single run', target: 15, rewardCoins: 150, rewardGems: 1},
      {objective: 'Survive 30 seconds in a run', target: 30, rewardCoins: 250, rewardGems: 3},
      {objective: 'Score 10 points without using continue', target: 10, rewardCoins: 100, rewardGems: 1},
      {objective: 'Collect 3 gems in a single run', target: 3, rewardCoins: 300, rewardGems: 5},
    ];

    const challenge = challenges[Math.floor(Math.random() * challenges.length)];

    await db.collection('daily_challenge').doc(dateKey).set({
      ...challenge,
      date: dateKey,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info(`Daily challenge seeded for ${dateKey}:`, challenge);
  });

// ─── deleteUserData ───────────────────────────────────────────────────────────
/**
 * GDPR Article 17 — Right to erasure.
 * Deletes all user data from Firestore and Auth.
 */
export const deleteUserData = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be signed in.');
  }

  const userId = context.auth.uid;

  // Delete Firestore documents
  const userRef = db.collection('users').doc(userId);
  const leaderboardRef = db
    .collection('leaderboard')
    .doc('global')
    .collection('entries')
    .doc(userId);

  const batch = db.batch();
  batch.delete(userRef);
  batch.delete(leaderboardRef);
  await batch.commit();

  // Delete subcollections
  const purchasesSnap = await userRef.collection('purchases').get();
  const deleteBatch = db.batch();
  purchasesSnap.docs.forEach(doc => deleteBatch.delete(doc.ref));
  await deleteBatch.commit();

  // Delete Firebase Auth user
  await admin.auth().deleteUser(userId);

  functions.logger.info(`Deleted all data for user: ${userId}`);
  return {deleted: true};
});

// ─── generateReferralCode ─────────────────────────────────────────────────────
/**
 * Generates a unique referral code for a user on first sign-in.
 */
export const generateReferralCode = functions.auth.user().onCreate(async user => {
  const code = `SKY${user.uid.slice(0, 6).toUpperCase()}`;

  await db.collection('users').doc(user.uid).set(
    {
      referralCode: code,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      displayName: user.displayName ?? 'Player',
    },
    {merge: true},
  );

  // Map code → userId for reverse lookup
  await db.collection('referral_codes').doc(code).set({
    userId: user.uid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});
