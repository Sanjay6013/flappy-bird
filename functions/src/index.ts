/**
 * Sky Pulse — Firebase Cloud Functions
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as crypto from 'crypto';
import {google} from 'googleapis';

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

// ─── Receipt Verification Helpers ────────────────────────────────────────────

/**
 * Known Sky Pulse product identifiers.
 * Any productId not in this list is rejected outright.
 */
const VALID_PRODUCTS = [
  'com.skypulse.remove_ads',
  'com.skypulse.starter_pack',
  'com.skypulse.zen_mode',
  'com.skypulse.gems_small',
  'com.skypulse.gems_medium',
  'com.skypulse.gems_large',
  'com.skypulse.season_pass',
] as const;

/**
 * Products that are consumable (can be purchased multiple times).
 * Non-consumable products use the productId as the purchase doc ID to
 * prevent duplicate grants.  Consumable products use a unique hash so
 * each individual transaction is recorded separately.
 */
const CONSUMABLE_PRODUCTS = new Set([
  'com.skypulse.gems_small',
  'com.skypulse.gems_medium',
  'com.skypulse.gems_large',
]);

/**
 * Generate a SHA-256 hash of a receipt/token to detect replay attacks.
 * The same receipt submitted twice will produce the same hash, allowing
 * us to reject the duplicate.
 */
function hashReceipt(purchaseToken: string, productId: string): string {
  return crypto
    .createHash('sha256')
    .update(`${purchaseToken}:${productId}`)
    .digest('hex');
}

/**
 * Check Firestore for a previously-verified receipt with the same hash.
 * Returns true if this exact receipt was already processed (replay attack).
 */
async function isReceiptAlreadyVerified(receiptHash: string): Promise<boolean> {
  const snap = await db
    .collection('verified_receipts')
    .doc(receiptHash)
    .get();
  return snap.exists;
}

/**
 * Record a successfully-verified receipt hash to prevent replay attacks.
 */
async function recordVerifiedReceipt(
  receiptHash: string,
  userId: string,
  productId: string,
  platform: 'ios' | 'android',
): Promise<void> {
  await db.collection('verified_receipts').doc(receiptHash).set({
    userId,
    productId,
    platform,
    verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

// ─── Android (Google Play) Receipt Verification ─────────────────────────────

/**
 * Verify an Android purchase token with the Google Play Developer API.
 *
 * Prerequisites:
 * 1. Create a service account in Google Cloud Console with
 *    "Android Publisher" role.
 * 2. Download the JSON key file and store it as a Firebase Functions
 *    config secret or place it in the functions directory during CI/CD.
 * 3. Set the environment variable / config:
 *      firebase functions:config:set \
 *        play.package_name="com.skypulse.app" \
 *        play.service_account_path="./service-account-play.json"
 *
 *    OR use GOOGLE_APPLICATION_CREDENTIALS if deploying with the same
 *    service account that has Play Developer API access.
 *
 * The function uses googleapis `androidpublisher.purchases.products.get`
 * for one-time products and `androidpublisher.purchases.subscriptions.get`
 * for subscription products (season pass).
 */
async function verifyAndroidReceipt(
  productId: string,
  purchaseToken: string,
): Promise<{valid: boolean; orderId?: string; error?: string}> {
  try {
    // Authenticate with Google Play Developer API.
    // Option A: Use the default service account (if it has Play Console access).
    // Option B: Load a dedicated service account key file.
    //
    // To use a dedicated key, uncomment the following and set the config:
    //   const keyPath = functions.config().play?.service_account_path;
    //   const auth = new google.auth.GoogleAuth({
    //     keyFile: keyPath,
    //     scopes: ['https://www.googleapis.com/auth/androidpublisher'],
    //   });
    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/androidpublisher'],
    });

    const androidPublisher = google.androidpublisher({version: 'v3', auth});

    // Package name — set via Firebase Functions config or hard-code for now.
    // firebase functions:config:set play.package_name="com.skypulse.app"
    const packageName =
      functions.config().play?.package_name ?? 'com.skypulse.app';

    const isSubscription = productId === 'com.skypulse.season_pass';

    if (isSubscription) {
      // ── Subscription verification ──
      const response = await androidPublisher.purchases.subscriptions.get({
        packageName,
        subscriptionId: productId,
        token: purchaseToken,
      });

      const purchase = response.data;

      // paymentState: 0 = pending, 1 = received, 2 = free trial, 3 = deferred
      if (
        purchase.paymentState === undefined ||
        (purchase.paymentState !== 1 && purchase.paymentState !== 2)
      ) {
        return {valid: false, error: 'Payment not received for subscription.'};
      }

      // cancelReason being set means the subscription was cancelled/refunded
      if (purchase.cancelReason !== undefined && purchase.cancelReason !== null) {
        return {valid: false, error: 'Subscription was cancelled or refunded.'};
      }

      return {valid: true, orderId: purchase.orderId ?? undefined};
    } else {
      // ── One-time product verification ──
      const response = await androidPublisher.purchases.products.get({
        packageName,
        productId,
        token: purchaseToken,
      });

      const purchase = response.data;

      // purchaseState: 0 = purchased, 1 = canceled, 2 = pending
      if (purchase.purchaseState !== 0) {
        return {
          valid: false,
          error: `Purchase not completed. State: ${purchase.purchaseState}`,
        };
      }

      // consumptionState: 0 = not consumed, 1 = consumed
      // For consumable products, the client should consume after verification.
      // We still grant entitlements here; the client handles consumption.

      return {valid: true, orderId: purchase.orderId ?? undefined};
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    functions.logger.error('[verifyPurchase] Android verification failed:', message);
    return {valid: false, error: `Android verification error: ${message}`};
  }
}

// ─── iOS (Apple App Store) Receipt Verification ─────────────────────────────

/**
 * Verify an iOS receipt with Apple's verifyReceipt endpoint.
 *
 * Prerequisites:
 * 1. Obtain your App-Specific Shared Secret from App Store Connect:
 *    My Apps → (your app) → In-App Purchases → App-Specific Shared Secret
 * 2. Store it as a Firebase Functions config secret:
 *      firebase functions:config:set apple.shared_secret="YOUR_SECRET_HERE"
 *
 * Flow:
 * 1. First try the production endpoint.
 * 2. If Apple returns status 21007 (sandbox receipt sent to production),
 *    retry against the sandbox endpoint.
 * 3. Validate the bundle_id and product_id in the decoded receipt.
 *
 * NOTE: Apple has introduced App Store Server API (v2) with JWS-signed
 * transactions. For new integrations, consider migrating to the v2 API
 * which uses signed notifications instead of polling verifyReceipt.
 * The verifyReceipt endpoint is still supported but may be deprecated
 * in the future. See: https://developer.apple.com/documentation/appstoreserverapi
 */

const APPLE_PRODUCTION_URL = 'https://buy.itunes.apple.com/verifyReceipt';
const APPLE_SANDBOX_URL = 'https://sandbox.itunes.apple.com/verifyReceipt';
const EXPECTED_BUNDLE_ID = 'com.skypulse.app'; // Update to your actual bundle ID

interface AppleVerifyResponse {
  status: number;
  receipt?: {
    bundle_id: string;
    in_app: Array<{
      product_id: string;
      transaction_id: string;
      original_transaction_id: string;
      purchase_date_ms: string;
      cancellation_date_ms?: string;
    }>;
  };
  latest_receipt_info?: Array<{
    product_id: string;
    transaction_id: string;
    expires_date_ms?: string;
    cancellation_date_ms?: string;
  }>;
}

async function callAppleVerifyEndpoint(
  url: string,
  receiptData: string,
  sharedSecret: string,
): Promise<AppleVerifyResponse> {
  // Use dynamic import for node-fetch (ESM) or the built-in fetch in Node 18+
  const response = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      'receipt-data': receiptData,
      password: sharedSecret,
      'exclude-old-transactions': true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Apple endpoint returned HTTP ${response.status}`);
  }

  return (await response.json()) as AppleVerifyResponse;
}

async function verifyiOSReceipt(
  productId: string,
  receiptData: string,
): Promise<{valid: boolean; transactionId?: string; error?: string}> {
  try {
    // Shared secret from Firebase config
    // Set via: firebase functions:config:set apple.shared_secret="YOUR_SECRET"
    const sharedSecret = functions.config().apple?.shared_secret;
    if (!sharedSecret) {
      functions.logger.error(
        '[verifyPurchase] Apple shared secret not configured. ' +
        'Run: firebase functions:config:set apple.shared_secret="YOUR_SECRET"',
      );
      return {valid: false, error: 'Server configuration error: missing Apple shared secret.'};
    }

    // Step 1: Try production endpoint first
    let appleResponse = await callAppleVerifyEndpoint(
      APPLE_PRODUCTION_URL,
      receiptData,
      sharedSecret,
    );

    // Step 2: If status 21007, receipt is from sandbox — retry with sandbox URL
    if (appleResponse.status === 21007) {
      functions.logger.info('[verifyPurchase] Sandbox receipt detected, retrying with sandbox URL.');
      appleResponse = await callAppleVerifyEndpoint(
        APPLE_SANDBOX_URL,
        receiptData,
        sharedSecret,
      );
    }

    // Step 3: Check Apple's status code
    // 0 = valid, anything else = invalid
    // Common codes: 21000=bad JSON, 21002=malformed, 21003=auth fail,
    //               21005=server unavailable, 21006=subscription expired,
    //               21007=sandbox receipt, 21008=production receipt to sandbox
    if (appleResponse.status !== 0) {
      return {
        valid: false,
        error: `Apple receipt validation failed with status: ${appleResponse.status}`,
      };
    }

    // Step 4: Validate the bundle ID to prevent cross-app receipt fraud
    if (appleResponse.receipt?.bundle_id !== EXPECTED_BUNDLE_ID) {
      functions.logger.warn(
        `[verifyPurchase] Bundle ID mismatch. Expected: ${EXPECTED_BUNDLE_ID}, ` +
        `got: ${appleResponse.receipt?.bundle_id}`,
      );
      return {valid: false, error: 'Bundle ID mismatch.'};
    }

    // Step 5: Find the specific product in the receipt's in_app array
    const isSubscription = productId === 'com.skypulse.season_pass';

    if (isSubscription && appleResponse.latest_receipt_info) {
      // For subscriptions, check latest_receipt_info
      const activeSubscription = appleResponse.latest_receipt_info.find(
        (item) =>
          item.product_id === productId &&
          !item.cancellation_date_ms &&
          (item.expires_date_ms
            ? parseInt(item.expires_date_ms, 10) > Date.now()
            : true),
      );

      if (!activeSubscription) {
        return {valid: false, error: 'No active subscription found for this product.'};
      }

      return {valid: true, transactionId: activeSubscription.transaction_id};
    } else {
      // For one-time purchases, check in_app array
      const matchingPurchase = appleResponse.receipt?.in_app?.find(
        (item) =>
          item.product_id === productId && !item.cancellation_date_ms,
      );

      if (!matchingPurchase) {
        return {valid: false, error: 'Product not found in receipt.'};
      }

      return {valid: true, transactionId: matchingPurchase.transaction_id};
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    functions.logger.error('[verifyPurchase] iOS verification failed:', message);
    return {valid: false, error: `iOS verification error: ${message}`};
  }
}

// ─── verifyPurchase ───────────────────────────────────────────────────────────
/**
 * Server-side IAP receipt verification.
 * Verifies receipts with Apple/Google before granting entitlements.
 * Includes replay-attack prevention via receipt hashing.
 *
 * Client sends:
 *   - productId:      The SKU / product identifier
 *   - purchaseToken:  Android purchase token OR iOS base64 receipt data
 *   - platform:       'ios' | 'android'
 *
 * Returns:
 *   - { valid: true }  on success (entitlements already granted)
 *   - { valid: false, error: string }  on failure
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

  // ── Step 1: Validate input ────────────────────────────────────────────────
  if (!productId || !purchaseToken || !platform) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Missing required fields: productId, purchaseToken, platform.',
    );
  }

  if (!['ios', 'android'].includes(platform)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid platform.');
  }

  if (!(VALID_PRODUCTS as readonly string[]).includes(productId)) {
    functions.logger.warn(`[verifyPurchase] Unknown product: ${productId} from user: ${userId}`);
    return {valid: false, error: 'Unknown product ID.'};
  }

  // ── Step 2: Replay attack prevention ──────────────────────────────────────
  // Hash the receipt token + product ID to create a unique fingerprint.
  // If this hash already exists in the verified_receipts collection,
  // someone is trying to reuse the same receipt.
  const receiptHash = hashReceipt(purchaseToken, productId);

  if (await isReceiptAlreadyVerified(receiptHash)) {
    functions.logger.warn(
      `[verifyPurchase] Replay attack detected. Hash: ${receiptHash}, User: ${userId}`,
    );
    return {valid: false, error: 'This receipt has already been verified.'};
  }

  // ── Step 3: Platform-specific verification ────────────────────────────────
  let verificationResult: {valid: boolean; orderId?: string; transactionId?: string; error?: string};

  if (platform === 'android') {
    verificationResult = await verifyAndroidReceipt(productId, purchaseToken);
  } else {
    verificationResult = await verifyiOSReceipt(productId, purchaseToken);
  }

  // If verification failed, do NOT grant entitlements
  if (!verificationResult.valid) {
    functions.logger.warn(
      `[verifyPurchase] Verification failed for ${productId} on ${platform}. ` +
      `User: ${userId}. Error: ${verificationResult.error}`,
    );
    return {valid: false, error: verificationResult.error ?? 'Verification failed.'};
  }

  // ── Step 4: Record verified receipt hash (replay prevention) ──────────────
  await recordVerifiedReceipt(receiptHash, userId, productId, platform);

  // ── Step 5: Record purchase in user's subcollection ───────────────────────
  // For non-consumable products, use productId as doc ID (prevents duplicates).
  // For consumable products, use the receipt hash as doc ID (each purchase is unique).
  const purchaseDocId = CONSUMABLE_PRODUCTS.has(productId) ? receiptHash : productId;

  await db
    .collection('users')
    .doc(userId)
    .collection('purchases')
    .doc(purchaseDocId)
    .set({
      productId,
      platform,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      receiptHash,
      orderId: verificationResult.orderId ?? null,
      transactionId: verificationResult.transactionId ?? null,
    });

  // ── Step 6: Grant entitlements ────────────────────────────────────────────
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
      updates['stats.gems'] = admin.firestore.FieldValue.increment(50);
      updates['skins.owned'] = admin.firestore.FieldValue.arrayUnion('skin_pioneer');
      break;
    case 'com.skypulse.gems_small':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(50);
      break;
    case 'com.skypulse.gems_medium':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(250);
      break;
    case 'com.skypulse.gems_large':
      updates['stats.gems'] = admin.firestore.FieldValue.increment(1000);
      break;
    case 'com.skypulse.season_pass':
      updates['season_pass.isPremium'] = true;
      updates['season_pass.purchasedAt'] = admin.firestore.FieldValue.serverTimestamp();
      break;
  }

  if (Object.keys(updates).length > 0) {
    await db.collection('users').doc(userId).set(updates, {merge: true});
  }

  functions.logger.info(
    `[verifyPurchase] Verified & granted: ${productId} for user: ${userId} on ${platform}`,
  );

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
