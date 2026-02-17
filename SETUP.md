# Sky Pulse — Developer Setup Guide

## Prerequisites

- Node.js 18+ and Yarn
- Ruby 3.2+ (for Fastlane)
- Xcode 15+ (macOS, for iOS)
- Android Studio + Android SDK (API 26+)
- JDK 17

## Step 1: Initialize Native Project

The source code is ready. Generate the native Android/iOS shells:

```bash
# In the repo root
npx react-native@0.73 init SkyPulse --skip-install

# This creates android/ and ios/ directories.
# The existing src/ files will work on top of this native scaffold.
```

## Step 2: Install Dependencies

```bash
yarn install
cd ios && pod install && cd ..
```

## Step 3: Firebase Setup

1. Create Firebase projects: `sky-pulse-dev`, `sky-pulse-staging`, `sky-pulse-prod`
2. Enable: Auth, Firestore, Remote Config, Analytics, Crashlytics, FCM, Performance, Dynamic Links
3. Download and place config files:
   - Android: `android/app/google-services.json`
   - iOS: `ios/SkyPulse/GoogleService-Info.plist`

## Step 4: AdMob Setup

1. Create AdMob account at admob.google.com
2. Register iOS + Android app
3. Create ad units: Interstitial + Rewarded + Banner for each platform
4. Update `.env.development`, `.env.staging`, `.env.production` with real IDs
5. Update `android/app/src/main/AndroidManifest.xml` with AdMob app ID
6. Update `ios/SkyPulse/Info.plist` with AdMob app ID

## Step 5: Firebase Remote Config

Set these keys in the Firebase console (values = defaults from `GameConfig.ts`):

| Key | Default Value |
|---|---|
| `gravity` | `0.65` |
| `flap_impulse` | `-12.5` |
| `max_fall_speed` | `14.0` |
| `hitbox_forgiveness` | `0.85` |
| `obstacle_speed_base` | `3.5` |
| `obstacle_speed_max` | `7.0` |
| `obstacle_spawn_interval_ms` | `1800` |
| `gap_size_initial` | `220` |
| `gap_size_min` | `140` |
| `ftue_ad_grace_games` | `5` |
| `interstitial_cooldown_ms` | `60000` |
| `interstitial_every_n_games` | `3` |
| `seasonal_event_active` | `false` |
| `weekly_skin_enabled` | `true` |

## Step 6: Deploy Cloud Functions

```bash
cd functions
yarn install
yarn build
cd ..
firebase deploy --only functions
```

## Step 7: Seed Today's Daily Challenge

```bash
# Manually create today's challenge in Firestore console:
# Collection: daily_challenge / Document: 2026-02-17
# Fields:
#   objective: "Score 10 points in a single run"
#   target: 10
#   rewardCoins: 200
#   rewardGems: 2
```

Or trigger `seedDailyChallenge` via Firebase console → Functions → Run.

## Step 8: Run the App

```bash
# Android
yarn android

# iOS
yarn ios
```

## Step 9: CI/CD Secrets

Add these to GitHub repository secrets (Settings → Secrets):

| Secret | Description |
|---|---|
| `GOOGLE_SERVICES_JSON` | Base64-encoded google-services.json (dev) |
| `GOOGLE_SERVICES_JSON_PROD` | Base64-encoded google-services.json (prod) |
| `GOOGLE_SERVICE_INFO_PLIST` | Base64-encoded GoogleService-Info.plist (dev) |
| `GOOGLE_SERVICE_INFO_PLIST_PROD` | Base64-encoded GoogleService-Info.plist (prod) |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded release keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Key password |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Google Play service account JSON |
| `APP_STORE_CONNECT_API_KEY_JSON` | ASC API key JSON |
| `IOS_DISTRIBUTION_CERT_BASE64` | Base64-encoded distribution cert .p12 |
| `IOS_DISTRIBUTION_CERT_PASSWORD` | Cert password |
| `KEYCHAIN_PASSWORD` | Temporary keychain password for CI |
| `FIREBASE_APP_ID_ANDROID` | Firebase App ID (Android) |
| `CODECOV_TOKEN` | Codecov.io upload token |

## App Store Setup

### iOS (App Store Connect)
1. Create app with bundle ID `com.skypulse`
2. Add `PrivacyInfo.xcprivacy` is already in `ios/SkyPulse/` — this is required since May 2024
3. Configure ATT usage description in Info.plist
4. Submit to TestFlight before external testing

### Android (Google Play Console)
1. Create app with package name `com.skypulse`
2. Complete Data Safety form (required before submission)
3. Upload first release to Internal Testing track

## GDPR Compliance

The Google UMP SDK (bundled with react-native-google-mobile-ads) handles GDPR consent.
- It auto-shows when user is in EEA/UK
- ATT prompt is shown after 3rd game over (implemented in `AdService.ts`)
- "Delete My Data" is in Settings → calls `deleteUserData` Cloud Function

## Security Notes

- Never commit `.env.*` files (in `.gitignore`)
- Never commit `google-services.json` or `GoogleService-Info.plist` (in `.gitignore`)
- Replace `REPLACE_WITH_SHA256_CERT_HASH` in `SecurityService.ts` with your release signing cert hash
- Replace `REPLACE_WITH_APPLE_TEAM_ID` with your Apple team ID
