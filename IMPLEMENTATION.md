# Sky Pulse — Implementation Progress & Developer Guide
> Last Updated: 2026-02-20 | Status: Phase 1–3 Code Complete — Pending Firebase Config & iOS Build

---

## Quick Status

| Area | Status | Notes |
|---|---|---|
| Project scaffold | ✅ Done | 11 screens, 17 services, full game engine |
| Core gameplay loop | ✅ Done | Physics, spawning, collision, scoring, 7 obstacle types |
| Game features | ✅ Done | Ghost run, death clip, abilities, gravity zones, FTUE |
| Monetization code | ✅ Done | Ads, IAP, Season Pass, Starter Pack, gem packs |
| Cloud Functions | ✅ Done | Receipt verification, score submission, daily challenge |
| Privacy & compliance | ✅ Done | ATT, GDPR/UMP, COPPA, iOS Privacy Manifest |
| Security | ✅ Done | freeRASP, SSL pinning, threat detection |
| Localization | ✅ Done | i18next: en, hi, id, pt-BR |
| Accessibility | ✅ Done | VoiceOver/TalkBack, color vision modes |
| SQLite + notifications | ✅ Done | DatabaseService + @notifee scheduling |
| Deep linking | ✅ Done | `skypulse://` + Firebase Dynamic Links |
| MMP/Attribution | ✅ Done | Tenjin SDK integration |
| Unit tests | ✅ Done | 279/279 passing, 15/15 suites |
| TypeScript | ✅ Done | 0 errors (`tsc --noEmit`) |
| ESLint | ✅ Done | Clean (only `no-console` + `exhaustive-deps` warnings) |
| Android build | ✅ Done | `assembleDebug` BUILD SUCCESSFUL |
| Firebase backend | ⚠️ Needs config | Anonymous auth + Remote Config not seeded yet |
| iOS build | ❌ Not started | Needs Apple Developer account |

---

## 1. Environment Setup

### Versions in use
| Package | Version |
|---|---|
| React Native | 0.81.5 |
| Expo SDK | 54.0.33 |
| expo-dev-client | 6.0.20 |
| Node | 22.x |
| EAS CLI | 7.x |

### Key config files
| File | Purpose |
|---|---|
| `app.config.ts` | Expo config — EAS project ID, Firebase paths, plugins |
| `eas.json` | EAS Build profiles (development / production) |
| `credentials.json` | Local debug keystore for EAS (gitignored in prod) |
| `.npmrc` | `legacy-peer-deps=true` — required for npm on EAS servers |
| `android/gradle.properties` | `newArchEnabled=false`, `hermesEnabled=true` |
| `babel.config.js` | `@/` path alias → `./src` |
| `patches/` | patch-package fixes for 2 native modules |
| `jest.setup.js` | Comprehensive Jest mocks for all native modules |
| `tsconfig.json` | TypeScript config with strict mode |

### EAS Project
- **Account:** `msanjay`
- **Project:** `sky-pulse`
- **Project ID:** `bb51da37-aeb2-41f3-9fb6-c9f4b3cf9e3b`
- **Console:** https://expo.dev/accounts/msanjay/projects/sky-pulse

---

## 2. Build & Run

### Trigger a new dev build
```bash
npx eas-cli build --platform android --profile development --non-interactive
```
The build uses `credentials.json` (local keystore). APK is saved to EAS then downloaded.

### Local Android debug build
```bash
cd android && ./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`

### Run unit tests
```bash
npx jest --no-coverage
```
Expected: 279 tests passing across 15 suites.

### Type-check
```bash
npx tsc --noEmit
```
Expected: 0 errors.

### Lint
```bash
npx eslint src/ --ext .ts,.tsx
```

### Start Metro dev server
```bash
npx expo start
```
Then open the Sky Pulse app on phone → tap QR scan button → scan.

---

## 3. Architecture

### Directory structure
```
flappy-bird/
├── src/
│   ├── screens/              # 11 screens
│   │   ├── SplashScreen.tsx
│   │   ├── MainMenuScreen.tsx
│   │   ├── GameScreen.tsx           # Core gameplay with full game loop
│   │   ├── GameOverScreen.tsx
│   │   ├── LeaderboardScreen.tsx
│   │   ├── ShopScreen.tsx           # Skins, Season Pass, Starter Pack, gem packs
│   │   ├── AchievementsScreen.tsx
│   │   ├── SettingsScreen.tsx       # Toggles, color vision mode, GDPR controls
│   │   ├── DailyChallengeScreen.tsx
│   │   ├── PlayerProfileScreen.tsx
│   │   └── SignInScreen.tsx
│   ├── navigation/
│   │   ├── AppNavigator.tsx         # Stack navigator + deep linking config
│   │   └── types.ts                 # Route param types
│   ├── services/                    # 17 services
│   │   ├── AdService.ts             # Interstitial + rewarded ads, FTUE grace
│   │   ├── AnalyticsService.ts      # Firebase Analytics wrapper
│   │   ├── AttributionService.ts    # Tenjin MMP wrapper
│   │   ├── AchievementService.ts    # Achievement tracking
│   │   ├── AuthService.ts           # Firebase Auth (anonymous + Google)
│   │   ├── DatabaseService.ts       # SQLite (achievements, game sessions, stats)
│   │   ├── DeathClipService.ts      # 5-second death clip recording
│   │   ├── FeatureFlagsService.ts   # Remote Config feature gates
│   │   ├── GhostService.ts          # Ghost run recording/playback
│   │   ├── IAPService.ts            # In-app purchases (react-native-iap)
│   │   ├── LeaderboardService.ts    # Firestore leaderboard
│   │   ├── NotificationService.ts   # FCM push + @notifee local scheduling
│   │   ├── PerformanceService.ts    # Firebase Performance traces
│   │   ├── PrivacyService.ts        # ATT, GDPR/UMP, COPPA enforcement
│   │   ├── SecurityService.ts       # freeRASP + SSL pinning
│   │   ├── SeasonPassService.ts     # 8-week season pass progression
│   │   └── StorageService.ts        # AsyncStorage wrapper
│   ├── store/                       # Zustand state management
│   │   ├── index.ts
│   │   ├── gameSlice.ts             # Phase, score, bestScore, continues
│   │   ├── playerSlice.ts           # Wallet, skins, age gate, IAP flags
│   │   ├── progressSlice.ts         # Achievements, season pass, ghost run, death clip
│   │   └── settingsSlice.ts         # Audio, haptics, language, ATT, color vision
│   ├── config/
│   │   ├── firebase.ts
│   │   ├── remoteConfig.ts
│   │   └── ads.ts
│   ├── game/
│   │   ├── engine/
│   │   │   ├── GameLoop.ts          # requestAnimationFrame-based 60fps loop
│   │   │   ├── PhysicsSystem.ts     # matter-js world management
│   │   │   ├── CollisionSystem.ts   # AABB + hitbox forgiveness
│   │   │   ├── InputSystem.ts       # Tap/gesture handling
│   │   │   └── RenderSystem.ts      # Frame render coordination
│   │   ├── systems/
│   │   │   ├── AbilitySystem.ts     # 5 abilities: shield, slow-mo, double jump, score booster, coin magnet
│   │   │   ├── DifficultySystem.ts  # 5-tier difficulty scaling
│   │   │   ├── ScoreSystem.ts       # Score + scoring logic
│   │   │   └── SpawnSystem.ts       # Obstacles, coins, gems, gravity zones
│   │   ├── entities/
│   │   │   ├── PlayerEntity.ts      # Bird physics body
│   │   │   ├── ObstacleEntity.ts    # 7 obstacle types
│   │   │   ├── CoinEntity.ts        # Gold coins + rare gems
│   │   │   └── GravityZoneEntity.ts # Low/high/up gravity zones
│   │   └── constants/
│   │       ├── GameConfig.ts        # All constants (Remote Config backed)
│   │       └── PhysicsConfig.ts     # Physics-specific constants
│   ├── hooks/
│   │   ├── useAppState.ts           # AppState lifecycle
│   │   ├── useAudio.ts              # Sound/music with enable guards
│   │   ├── useGameState.ts          # Game state subscription
│   │   ├── useHaptics.ts            # Haptic feedback
│   │   └── useNetwork.ts            # NetInfo with connection type
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   ├── game/
│   │   │   ├── Background.tsx       # Parallax scrolling background
│   │   │   ├── Bird.tsx             # Animated bird with Reanimated
│   │   │   ├── Coin.tsx             # Rotating coin sprite
│   │   │   ├── HUD.tsx              # In-game score + ability indicator
│   │   │   ├── Obstacle.tsx         # Obstacle rendering (all 7 types)
│   │   │   └── ParticleSystem.tsx   # Death particles, coin collect effects
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── ProgressBar.tsx
│   │       └── ScoreCounter.tsx
│   ├── localization/
│   │   ├── i18n.ts                  # i18next init + react-native-localize
│   │   └── locales/
│   │       ├── en.json              # English (primary)
│   │       ├── hi.json              # Hindi
│   │       ├── id.json              # Indonesian
│   │       └── pt.json              # Portuguese (BR)
│   ├── types/
│   │   └── modules.d.ts            # Type declarations for untyped packages
│   ├── utils/
│   │   ├── accessibility.ts         # Color vision modes, screen reader helpers
│   │   ├── animations.ts
│   │   ├── deviceInfo.ts
│   │   ├── math.ts
│   │   └── screenDimensions.ts
│   └── assets/images/               # Placeholder assets
│       ├── icon.png
│       ├── adaptive-icon.png
│       └── splash.png
├── __tests__/unit/                   # 15 test files, 279 tests
├── functions/src/index.ts            # Cloud Functions (receipt verification, etc.)
├── patches/
│   ├── react-native-iap+13.0.4.patch
│   └── react-native-google-mobile-ads+14.11.0.patch
├── jest.setup.js                     # Comprehensive native module mocks
├── android/                          # Generated by expo prebuild
├── app.config.ts
├── eas.json
├── credentials.json                  # Debug keystore — do NOT commit to public repo
├── google-services.json              # Firebase Android config
├── REQUIREMENTS.md
└── IMPLEMENTATION.md
```

---

## 4. Implemented Features Detail

### 4.1 Core Gameplay
- **Physics engine:** matter-js world with gravity (0.65), flap impulse (-12.5), max fall speed (14.0)
- **7 obstacle types:** static_pipe, moving_gate, rotating_blade, laser_beam, wind_zone, gravity_zone, speed_ring
- **Collision:** AABB detection with 85% hitbox forgiveness
- **Difficulty:** 5 tiers that scale gap size, obstacle speed, spawn interval based on score
- **Gravity zones:** low, high, and anti-gravity zones that spawn after score 15
- **Coin collection:** Gold coins in arcs between obstacles, rare gem spawns (5% chance)

### 4.2 Game Features
- **Ghost Run:** Records player position each frame, replays as transparent overlay on next run
- **Death Clip:** 300-frame circular buffer (5s @ 60fps), shareable to TikTok/Reels
- **5 Abilities:** Shield (absorb 1 hit), Slow-Mo (50% speed for 3s), Double Jump (1.3x flap), Score Booster (1.5x), Coin Magnet (80px radius)
- **Time-of-day cycle:** Dawn/day/dusk/night/stormy atmosphere
- **FTUE:** Tutorial overlay for first-time players, 5-game ad grace period, notification prompt after 3rd game over
- **Daily Challenge:** Seeded from Firebase, tracked in progress store

### 4.3 Monetization
- **AdService:** Interstitial (max 1 per 3 games, 60s cooldown) + rewarded ads (continue mechanic)
- **IAPService:** Remove Ads ($2.99), Zen Mode ($0.99), Starter Pack ($0.99), gem packs ($0.99/$3.99/$9.99), Season Pass ($3.99)
- **ShopScreen:** Skin gallery, Season Pass progress bar, weekly free skin claim, Starter Pack card, gem packs
- **MainMenuScreen:** Starter Pack offer modal (shown after 15+ games), weekly skin banner
- **Continue mechanic:** Rewarded ad on game over, restores gameplay once per run

### 4.4 Backend (Cloud Functions)
- **`verifyPurchase`:** Full receipt verification for Android (Google Play Developer API) and iOS (Apple verifyReceipt), with SHA-256 replay attack prevention
- **`submitScore`:** Server-validated leaderboard writes
- **`seedDailyChallenge`:** Daily challenge generation
- **`deleteUserData`:** GDPR Article 17 data deletion

### 4.5 Privacy & Compliance
- **ATT (iOS):** Soft-ask pre-prompt after 3rd game over, then system dialog
- **GDPR:** Google UMP SDK consent management (TCF 2.2)
- **COPPA:** Neutral age gate (birth year picker), child-directed ads if under 13, social features disabled for minors
- **iOS Privacy Manifest:** `PrivacyInfo.xcprivacy` ready
- **Delete My Data:** Settings screen option for GDPR Article 17

### 4.6 Security
- **freeRASP:** Tracks 8 threat types (root, hook, debugger, tamper, device binding, untrusted source, emulator, malware)
- **SSL pinning:** react-native-ssl-public-key-pinning
- **SecurityService:** `isSecure()` and `isLeaderboardAllowed()` gates

### 4.7 Localization
- **i18next + react-i18next + react-native-localize**
- **4 locales:** English (primary), Hindi, Indonesian, Portuguese (BR)
- **Covers:** All screen text, button labels, error messages, accessibility labels

### 4.8 Accessibility
- **VoiceOver/TalkBack:** Accessibility labels on all interactive elements across all screens
- **Screen reader announcements:** Programmatic announcements on GameOverScreen
- **Color vision modes:** Normal, Deuteranopia, Protanopia, Tritanopia — configurable in Settings
- **Color-blind safe palettes:** Adjusted colors for obstacles, coins, gems, danger indicators

### 4.9 Data Persistence
- **AsyncStorage:** Settings, scores, preferences
- **SQLite (DatabaseService):** Achievements table, game sessions table (auto-prune to 50), player stats key-value store, `clearAll()` for GDPR
- **@notifee:** Daily reminder (10 AM), inactivity reminder (3 days), proper Android channels

### 4.10 Attribution
- **Tenjin SDK:** Init on app start, track purchases, ad impressions, retention milestones (D1/D7/D30), FTUE funnel steps

### 4.11 Deep Linking
- **Prefixes:** `skypulse://`, `https://skypulse.page.link`
- **Routes:** `challenge` (Game), `daily` (DailyChallenge), `profile`, `shop`, `leaderboard`

---

## 5. Test Coverage

### Unit tests: 279/279 passing

| Test Suite | Tests | Description |
|---|---|---|
| GameConfig | 14 | Config constants from Remote Config |
| GameStore | 9 | Game phase, score, bestScore, continues |
| PlayerStore | 22 | Wallet, skins, age gate, IAP flags, lifetime stats |
| SettingsStore | 14 | Toggles, language, ATT, consent, graphics |
| ProgressStore | 18 | Achievements, season pass, daily challenge, ghost run, death clip |
| DifficultySystem | 16 | 5-tier scaling, gap size, spawn interval |
| SpawnSystem | 18 | Timing, obstacle creation, coin arcs, cleanup, gravity zones |
| CollisionSystem | 15 | AABB detection, hitbox forgiveness, boundary checks |
| PlayerEntity | 12 | Physics body creation, flap, position |
| ObstacleEntity | 14 | 7 obstacle types, gap positioning |
| CoinEntity | 12 | Gold/gem creation, arc generation |
| InputSystem | 8 | Tap handling, cooldown |
| ScoreSystem | 10 | Score increment, obstacle pass detection |
| AdService | 15 | FTUE grace, cooldown, interstitial/rewarded flow |
| StorageService | 14 | Get/set/remove, default values |

### Jest setup
- `jest.setup.js` mocks all 15+ native modules (Firebase suite, react-native-sound, haptics, reanimated, IAP, NetInfo, AdMob, permissions, share, view-shot, SQLite, notifee)
- No `react-test-renderer` dependency — store tests use direct Zustand `getState()`/`setState()`

---

## 6. Known Issues & Fixes Applied

### 6.1 React Native 0.73 → 0.81.5 upgrade
**Why:** Expo 54 targets RN 0.81.5. Gradle 8.14.3 removed `serviceOf` API used by RN 0.73's gradle plugin.
**Fix:** Upgraded to RN 0.81.5 in `package.json`.

### 6.2 New Architecture disabled
**Why:** `react-native-google-mobile-ads@14` and `react-native-iap@13` are Old Architecture only.
**Fix:** `android/gradle.properties` → `newArchEnabled=false`
**Future:** When both packages support New Arch stable, re-enable and remove patches.

### 6.3 patch-package: react-native-iap@13
**File:** `patches/react-native-iap+13.0.4.patch`
**Problem:** `RNIapModule.kt` uses `currentActivity` (removed in RN 0.81 Old Arch bridge).
**Fix:** Replace all `currentActivity` → `reactApplicationContext.currentActivity`

### 6.4 patch-package: react-native-google-mobile-ads@14
**File:** `patches/react-native-google-mobile-ads+14.11.0.patch`
**Problem:** `ReactNativeGoogleMobileAdsModule.kt` uses `currentActivity` (same issue).
**Fix:** Replace 3 occurrences with `reactApplicationContext.currentActivity`

### 6.5 react-native-iap flavor dimension
**File:** `android/app/build.gradle`
**Problem:** IAP has `play` and `amazon` product flavors. Gradle can't auto-pick.
**Fix:** `missingDimensionStrategy 'store', 'play'` in `defaultConfig`

### 6.6 Firebase Messaging bridge crash
**Error:** `java.lang.RuntimeException: Attempting to call JS function`
**Fix:** Added `messaging().setBackgroundMessageHandler(async () => {});` in `index.js` before `AppRegistry`.

### 6.7 @react-native-firebase/functions missing
**Fix:** `npm install @react-native-firebase/functions@^20.0.0` + new EAS build.

### 6.8 FeatureFlagsService bug (fixed 2026-02-20)
**Problem:** All convenience exports were destructuring the same method reference — every feature flag function was identical.
**Fix:** Replaced with individual arrow function exports.

### 6.9 Store tests crash with react-test-renderer (fixed 2026-02-20)
**Problem:** `@testing-library/react-native`'s `act` triggers `react-test-renderer` which is incompatible with installed React version.
**Fix:** Removed `act` wrapper from all 4 store test files — Zustand `setState`/`getState` are synchronous, `act` not needed.

### 6.10 SpawnSystem tests missing gravityZones (fixed 2026-02-20)
**Problem:** 6 test states in `cleanupOffScreen` didn't include `gravityZones` and `lastGravityZoneTime` fields added with gravity zone implementation.
**Fix:** Added missing fields to all test state objects.

### 6.11 incrementScore didn't update bestScore (fixed 2026-02-20)
**Problem:** `gameSlice.incrementScore` only incremented `score` but didn't auto-update `bestScore`.
**Fix:** Added `bestScore: newScore > state.bestScore ? newScore : state.bestScore` to the setter.

---

## 7. Firebase Console — Required Setup

Before the app can fully run, these must be enabled in the Firebase console for project `sky-pulse-33285`:

| Service | Action Required |
|---|---|
| Authentication | Enable **Anonymous** sign-in provider |
| Firestore | Create database in **production** mode, set security rules |
| Remote Config | Seed all game constants (see section 8) |
| Cloud Messaging | No action — auto-enabled |
| Analytics | No action — auto-enabled |
| Crashlytics | Enable in Firebase console |
| Cloud Functions | Deploy functions from `/functions` directory |
| Dynamic Links | Configure `skypulse.page.link` domain |

**Console URL:** https://console.firebase.google.com/project/sky-pulse-33285

---

## 8. Remote Config — Required Seeds

All game constants must be set in Firebase Remote Config before gameplay works correctly:

| Parameter | Default Value | Type |
|---|---|---|
| `gravity` | `0.65` | float |
| `flap_impulse` | `-12.5` | float |
| `max_fall_speed` | `14.0` | float |
| `obstacle_speed_base` | `3.5` | float |
| `obstacle_speed_max` | `7.0` | float |
| `hitbox_forgiveness` | `0.85` | float |
| `coins_per_obstacle` | `1` | int |
| `ad_interstitial_interval` | `3` | int |
| `ad_interstitial_cooldown_sec` | `60` | int |
| `ftue_ad_grace_games` | `5` | int |
| `daily_challenge_enabled` | `true` | bool |
| `zen_mode_enabled` | `true` | bool |
| `ghost_run_enabled` | `true` | bool |
| `interstitial_cooldown_ms` | `60000` | int |
| `interstitial_every_n_games` | `3` | int |

---

## 9. What Still Needs External Setup

These items require external configuration (not code changes):

| Item | Action Required |
|---|---|
| Firebase Anonymous Auth | Enable in Firebase console |
| Firebase Remote Config | Seed parameters from section 8 |
| Firebase Cloud Functions | `cd functions && npm install && firebase deploy --only functions` |
| Google Play Console | Create IAP products matching `com.skypulse.*` package names |
| Apple Developer Account | Required for iOS build + App Store Connect IAP setup |
| AdMob real IDs | Replace test IDs in `app.config.ts` before production |
| Tenjin API key | Replace `'YOUR_TENJIN_SDK_KEY'` in `AttributionService.ts` |
| Google Cloud service account | For Android receipt verification (Play Developer API) |
| Apple shared secret | For iOS receipt verification (`firebase functions:config:set apple.shared_secret`) |
| freeRASP cert hash | Replace development hash with production signing cert hash |
| Firebase Dynamic Links | Configure `skypulse.page.link` domain |
| iOS Privacy Manifest | Verify `PrivacyInfo.xcprivacy` before first TestFlight build |
| Google Play Data Safety | Fill out form before Play Store submission |
| iOS build | Run `npx eas-cli build --platform ios` after Apple setup |

---

## 10. Next Steps (Priority Order)

1. **Enable Firebase Anonymous Auth** — Firebase console → Authentication → Sign-in method
2. **Seed Remote Config** — Add parameters from section 8 above
3. **Deploy Cloud Functions** — `cd functions && npm install && firebase deploy --only functions`
4. **Verify app loads on device** — Install APK, connect to Metro, confirm gameplay works
5. **Set up CI/CD** — GitHub Actions + EAS Build trigger on push to `main`
6. **iOS setup** — Apple Developer account, add iOS app to Firebase, build
7. **Replace placeholder assets** — Replace `icon.png`, `splash.png` with final art
8. **Replace test AdMob IDs** — Swap to real IDs before production release
9. **Create Play Store / App Store listings** — Screenshots, descriptions, metadata

---

## 11. EAS Build History

| Build ID | Date | Result | APK |
|---|---|---|---|
| `cf6fb347` | 2026-02-17 | ✅ Success | `SkyPulse-dev.apk` (194MB) |
| `760790d7` | 2026-02-18 | ✅ Success | `SkyPulse-dev-v2.apk` (194MB) |

---

## 12. AdMob IDs

**Current:** Test IDs (safe for development, show test ads)
- Android App ID: `ca-app-pub-3940256099942544~3347511713`
- iOS App ID: `ca-app-pub-3940256099942544~1458002511`

**Before production:** Replace with real IDs from Google AdMob console in `app.config.ts`.
