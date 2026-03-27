# Sky Pulse — Full Production Development Requirements
> React Native Mobile Game | Flappy Bird-Inspired Arcade Runner
> Document Version: 1.2 | Last Updated: 2026-02-20

> **Implementation status tracked in:** [`IMPLEMENTATION.md`](./IMPLEMENTATION.md)

---

## Implementation Status Summary
> As of 2026-02-20

| Phase | Status | Notes |
|---|---|---|
| Project scaffold | ✅ Complete | All 10 screens, 17 services, game engine, 4 stores |
| EAS Build (Android) | ✅ Complete | Debug APK builds successfully (Gradle) |
| Metro dev server | ✅ Working | Bundles cleanly, connects to device |
| Firebase config | ⚠️ Partial | Project created; Anonymous auth + Remote Config not seeded yet |
| Core gameplay loop | ✅ Complete | Physics, spawning, collision, scoring, difficulty scaling |
| Game features | ✅ Complete | Ghost run, death clip, abilities, gravity zones, time-of-day, FTUE |
| Monetization code | ✅ Complete | AdService, IAPService, Season Pass, Starter Pack, gem packs |
| Cloud Functions | ✅ Complete | Receipt verification (Android + iOS), score submission, daily challenge seed |
| Privacy & Compliance | ✅ Complete | ATT, GDPR/UMP, COPPA age gate, iOS Privacy Manifest |
| Security | ✅ Complete | freeRASP, SSL pinning, SecurityService threat detection |
| Localization | ✅ Complete | i18next with en, hi, id, pt-BR locales |
| Accessibility | ✅ Complete | VoiceOver/TalkBack labels, color vision mode, screen reader announcements |
| SQLite + Notifications | ✅ Complete | DatabaseService (achievements/history), @notifee local scheduling |
| MMP/Attribution | ✅ Complete | Tenjin SDK integration via AttributionService |
| Deep linking | ✅ Complete | `skypulse://` + Firebase Dynamic Links config |
| Unit tests | ✅ Complete | 279/279 passing across 15 test suites |
| TypeScript type-check | ✅ Complete | 0 errors on `tsc --noEmit` |
| ESLint | ✅ Complete | Clean (only `no-console` and `exhaustive-deps` warnings) |
| Android build | ✅ Complete | `assembleDebug` BUILD SUCCESSFUL |
| iOS build | 🔲 Not started | Needs Apple Developer account |

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Core Game Design](#4-core-game-design)
5. [Mobile App Fundamentals](#5-mobile-app-fundamentals)
6. [Game Features](#6-game-features)
7. [Audio System](#7-audio-system)
8. [Animation System](#8-animation-system)
9. [Physics Engine](#9-physics-engine)
10. [State Management](#10-state-management)
11. [Data Storage & Persistence](#11-data-storage--persistence)
12. [UI & Screen Design](#12-ui--screen-design)
13. [Monetization](#13-monetization)
14. [Backend & Cloud Services](#14-backend--cloud-services)
15. [Analytics & Crash Reporting](#15-analytics--crash-reporting)
16. [Social Features](#16-social-features)
17. [Performance Optimization](#17-performance-optimization)
18. [Accessibility](#18-accessibility)
19. [Security](#19-security)
20. [Testing Strategy](#20-testing-strategy)
21. [App Store Submission](#21-app-store-submission)
22. [Growth Strategy](#22-growth-strategy)
23. [Development Phases](#23-development-phases)
24. [Definition of Done Checklist](#24-definition-of-done-checklist)
25. [LiveOps System](#25-liveops-system)
26. [Security Hardening](#26-security-hardening)
27. [Privacy & Compliance](#27-privacy--compliance)
28. [CI/CD Pipeline](#28-cicd-pipeline)
29. [Localization](#29-localization)
30. [A/B Testing Infrastructure](#30-ab-testing-infrastructure)
31. [User Acquisition & Viral Growth](#31-user-acquisition--viral-growth)
32. [KPIs & Analytics Dashboard](#32-kpis--analytics-dashboard)

---

## 1. Project Overview

### Game Name
**Sky Pulse**

### Concept
Sky Pulse is a production-quality, endless arcade runner inspired by Flappy Bird. The player controls a bird navigating through dynamically generated obstacles with skill-based mechanics including gravity zones, collectible coins, unlockable characters, and a competitive global leaderboard.

### Genre
Hyper-casual / Arcade / Endless Runner

### Target Platforms
- iOS 14.0+
- Android API 26+ (Android 8.0+)

### Target Audience
- Age: 10–35
- Casual gamers, commuters, students
- Primary: South Asia, Southeast Asia, Global

### Core Design Pillars
1. **Instant Play** — No sign-up required to start playing
2. **One-tap simplicity** — Tap to jump, nothing more
3. **Deep mastery** — Dynamic obstacles, gravity zones, skill ceiling
4. **Addictive loop** — Fast retry, coin collection, unlockables
5. **Social competition** — Leaderboards, share score, daily challenges

---

## 2. Tech Stack

### Frontend

| Layer | Technology | Purpose |
|---|---|---|
| Framework | React Native (CLI, not Expo) | Core cross-platform app |
| Navigation | React Navigation v6 | Screen routing |
| Game Engine | react-native-game-engine | Entity/system game loop |
| Physics | matter-js | 2D physics simulation |
| Animations | react-native-reanimated v3 | UI + game animations |
| Gestures | react-native-gesture-handler | Touch input |
| Audio | react-native-sound | SFX + background music |
| Storage | @react-native-async-storage/async-storage | Settings, scores |
| Database | react-native-sqlite-storage | Achievements, history |
| Secure Store | react-native-keychain | Auth tokens |
| Haptics | react-native-haptic-feedback | Vibration feedback |
| Device Info | react-native-device-info | Device detection |
| Permissions | react-native-permissions | Permission requests |
| Networking | @react-native-community/netinfo | Connection status |
| Images | react-native-fast-image | Optimized image rendering |
| Sharing | react-native-share | Social sharing |

### Backend & Cloud

| Service | Technology | Purpose |
|---|---|---|
| Auth | Firebase Authentication | Anonymous + Google login |
| Database | Firebase Firestore | Leaderboards, challenges |
| Config | Firebase Remote Config | Dynamic difficulty tuning |
| Analytics | Firebase Analytics | User behavior tracking |
| Crashes | Firebase Crashlytics | Error tracking |
| Performance | Firebase Performance | Frame rate, load time |
| Notifications | Firebase Cloud Messaging | Push notifications |
| Ads | react-native-google-mobile-ads | Revenue from ads |
| IAP | react-native-iap | In-app purchases |

### Development Tools

| Tool | Purpose |
|---|---|
| TypeScript | Type safety |
| ESLint + Prettier | Code quality |
| Jest | Unit testing |
| Detox | E2E testing |
| Fastlane | CI/CD, automated deployment |
| GitHub Actions | CI pipeline |
| Flipper | Debugging |
| Sentry | Additional error tracking |

---

## 3. Project Structure

```
sky-pulse/
├── android/                        # Android native project
├── ios/                            # iOS native project
├── src/
│   ├── assets/
│   │   ├── audio/
│   │   │   ├── music/
│   │   │   │   ├── menu_bg.mp3
│   │   │   │   └── game_bg.mp3
│   │   │   └── sfx/
│   │   │       ├── flap.wav
│   │   │       ├── coin.wav
│   │   │       ├── crash.wav
│   │   │       ├── button_click.wav
│   │   │       ├── score_milestone.wav
│   │   │       └── whoosh.wav
│   │   ├── images/
│   │   │   ├── birds/              # Bird skin sprites
│   │   │   ├── obstacles/          # Pipe, laser, gate sprites
│   │   │   ├── backgrounds/        # Parallax background layers
│   │   │   ├── ui/                 # Buttons, icons, panels
│   │   │   └── particles/          # Particle sprites
│   │   └── fonts/
│   ├── components/
│   │   ├── game/
│   │   │   ├── Bird.tsx
│   │   │   ├── Obstacle.tsx
│   │   │   ├── Coin.tsx
│   │   │   ├── Background.tsx
│   │   │   ├── ParticleSystem.tsx
│   │   │   └── HUD.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── ScoreCounter.tsx
│   │       └── ProgressBar.tsx
│   ├── screens/
│   │   ├── SplashScreen.tsx
│   │   ├── MainMenuScreen.tsx
│   │   ├── GameScreen.tsx
│   │   ├── GameOverScreen.tsx
│   │   ├── LeaderboardScreen.tsx
│   │   ├── ShopScreen.tsx
│   │   ├── AchievementsScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── DailyChallengeScreen.tsx
│   ├── game/
│   │   ├── engine/
│   │   │   ├── GameLoop.ts
│   │   │   ├── PhysicsSystem.ts
│   │   │   ├── CollisionSystem.ts
│   │   │   ├── RenderSystem.ts
│   │   │   └── InputSystem.ts
│   │   ├── entities/
│   │   │   ├── PlayerEntity.ts
│   │   │   ├── ObstacleEntity.ts
│   │   │   └── CoinEntity.ts
│   │   ├── systems/
│   │   │   ├── DifficultySystem.ts
│   │   │   ├── ScoreSystem.ts
│   │   │   └── SpawnSystem.ts
│   │   └── constants/
│   │       ├── GameConfig.ts
│   │       └── PhysicsConfig.ts
│   ├── store/
│   │   ├── index.ts                # Redux/Zustand store setup
│   │   ├── gameSlice.ts
│   │   ├── playerSlice.ts
│   │   ├── settingsSlice.ts
│   │   └── progressSlice.ts
│   ├── services/
│   │   ├── AudioService.ts
│   │   ├── AnalyticsService.ts
│   │   ├── LeaderboardService.ts
│   │   ├── StorageService.ts
│   │   ├── NotificationService.ts
│   │   ├── AdService.ts
│   │   └── IAPService.ts
│   ├── hooks/
│   │   ├── useGameState.ts
│   │   ├── useAudio.ts
│   │   ├── useHaptics.ts
│   │   ├── useAppState.ts
│   │   └── useNetwork.ts
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── utils/
│   │   ├── screenDimensions.ts
│   │   ├── deviceInfo.ts
│   │   ├── animations.ts
│   │   └── math.ts
│   └── config/
│       ├── firebase.ts
│       ├── ads.ts
│       └── remoteConfig.ts
├── __tests__/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.development
├── .env.staging
├── .env.production
├── package.json
├── tsconfig.json
└── REQUIREMENTS.md
```

---

## 4. Core Game Design

### 4.1 Game Concept: Sky Pulse

The bird moves through a dynamically-generated world at constant horizontal speed. The player taps the screen to flap and gain altitude. Gravity pulls the bird downward continuously. The player must survive as long as possible, collect coins, and navigate increasingly complex obstacles.

### 4.2 Core Game Loop

```
START
  ↓
MENU (tap to start)
  ↓
GAMEPLAY
  ├── Tap → Bird flaps up
  ├── Gravity → Bird falls
  ├── Navigate obstacles → Score increases
  ├── Collect coins → Currency earned
  └── Hit obstacle → GAME OVER
          ↓
    GAME OVER SCREEN
    ├── Show score / best score
    ├── Earn coins
    ├── Option: Watch ad → Continue once
    └── Tap retry → Back to GAMEPLAY
```

Fast retry cycle (< 2 seconds from game over to next game) is essential for retention.

### 4.3 Obstacle Types

| Obstacle | Description | Difficulty Tier |
|---|---|---|
| Static Pipes | Classic vertical pipes with a gap | 1 (Easy) |
| Moving Gates | Vertical pipes that move up/down | 2 |
| Rotating Blades | Spinning obstacles in the gap | 3 |
| Laser Beams | Horizontal lasers that pulse on/off | 3 |
| Wind Zones | Areas that push bird left/right | 2 |
| Gravity Zones | Areas that alter gravity (heavy, zero, reverse) | 4 |
| Speed Boost Rings | Pass through to gain +speed (bonus risk/reward) | 2 |

### 4.4 Coin & Currency System

- Gold Coins spawn in arcs/patterns between obstacles
- Coins collected during gameplay → bank
- Bank used in Shop for skins, abilities
- Hard currency (Gems) purchasable via IAP or earned slowly

### 4.5 Difficulty Scaling

Difficulty increases dynamically based on score:

| Score Range | Gap Size | Speed | Obstacle Types |
|---|---|---|---|
| 0 – 10 | 220px | 1.0x | Static only |
| 11 – 30 | 200px | 1.1x | Static + Moving |
| 31 – 60 | 180px | 1.25x | + Rotating |
| 61 – 100 | 160px | 1.4x | + Lasers |
| 101+ | 140px | 1.6x | All types |

First 5 seconds: extreme ease — player must feel instant competence.

### 4.6 Character Ability System

Unlockable abilities (equipped before game, one active at a time):

| Ability | Effect | Unlock Cost |
|---|---|---|
| Shield | 1 free hit per game | 500 coins |
| Slow-Mo | 3 seconds of 50% game speed | 800 coins |
| Double Jump | Extra flap mid-air | 1000 coins |
| Score Booster | +50% score multiplier | 1200 coins |
| Coin Magnet | Attract nearby coins | 600 coins |

### 4.7 Skin System

| Skin | Category | Unlock |
|---|---|---|
| Classic Bird | Default | Free |
| Neon Bird | Neon | 200 coins |
| Fire Bird | Fire | 500 coins |
| Cyber Bird | Cyber | 800 coins |
| Ghost Bird | Ghost | 1000 coins |
| Golden Bird | Legendary | 50 gems |
| Rainbow Bird | Special | Daily challenge reward |

### 4.8 Daily Challenge Mode

- Each day: fixed obstacle seed (same layout for all players)
- Global ranking for that day
- Attempt limit: 5 per day (reset midnight)
- Exclusive rewards: special skin, gems
- Requires backend (Firestore)

### 4.9 Rage Recovery (Continue Mechanic)

When the player dies:
- Option: "Watch Ad → Continue Once" (resume from death point)
- Option: "Spend 1 Gem → Continue" (premium)
- Available only once per game session
- Clear UI — not forced

### 4.10 Ghost Run System

- After completing any run, a "ghost" of the player's personal best run is stored locally
- Ghost is rendered as a translucent overlay of the bird's historical path
- Competitive driver: player races their own best ghost every run
- Future Phase 3 feature: "Race a Friend's Ghost" — download a specific friend's best-run ghost via Firestore
- Implementation: record `{timestamp, y}` pairs at 30Hz during best-run session; replay on subsequent runs

### 4.11 Starter Pack (One-Time IAP Offer)

- Triggered once per player lifetime: between hours 4–8 of cumulative gameplay (tracked via AsyncStorage)
- Content: 500 Gems + 1 exclusive "Pioneer" skin (not available anywhere else)
- Price: $0.99
- Displayed as a banner on the game-over screen with a countdown timer (23:59:59 — 24-hour window)
- Purpose: convert the maximum number of players into the paying cohort
- Requires internet connection (IAP). If offline, defer timer until reconnection.

### 4.12 Zen Mode

- Premium IAP ($0.99 one-time unlock)
- Removes all obstacles, removes death, removes score counter
- Infinite flying through a beautiful parallax environment with time-of-day cycle
- Background music transitions to a calmer ambient track
- Targets relaxation-motivated player segment
- Accessible from Main Menu → "Zen Mode" button (visible only after purchase or on first launch as a trial)
- Trial: 60-second preview of Zen Mode on first launch; then prompt to purchase

### 4.13 Time-of-Day Cycle (Atmosphere System)

- Background rotates through 4 visual states per session: Dawn → Day → Dusk → Night
- Each state changes sky gradient, parallax layer colors, and ambient lighting
- Cycle speed: one full rotation every ~20 obstacles (approx 5 minutes)
- No gameplay change — purely cosmetic
- Creates visual variety so no two runs look identical
- Stormy weather state: rare (10% chance) — adds rain particle layer and thunder SFX
- Implementation: Remote Config controls cycle speed for A/B testing

---

## 5. Mobile App Fundamentals

### 5.1 App Lifecycle Management

```typescript
// hooks/useAppState.ts
import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export const useAppState = (
  onBackground: () => void,
  onForeground: () => void
) => {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'background' || state === 'inactive') {
        onBackground(); // Pause physics, pause audio
      } else if (state === 'active') {
        onForeground(); // Resume game if was playing
      }
    });
    return () => subscription.remove();
  }, []);
};
```

Required behaviors:
- App → background: pause game engine, pause audio, save state
- App → foreground: show "resume" overlay, restore state
- App terminated: save high score and progress

### 5.2 Required Permissions

**Android (AndroidManifest.xml)**
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
```

**iOS (Info.plist)**
```xml
<key>NSUserNotificationsUsageDescription</key>
<string>We send daily challenge reminders and milestone notifications.</string>
```

### 5.3 Deep Linking

Support URL schemes for sharing:
- `skypulse://` — Open app to menu
- `skypulse://challenge/{id}` — Open specific daily challenge
- `skypulse://leaderboard` — Open leaderboard screen
- Universal Links: `https://skypulse.app/share?score=2850`

### 5.4 Push Notifications

| Notification Type | Trigger | Timing |
|---|---|---|
| Daily Challenge Available | New challenge starts | 8–9 AM local |
| Friend Beat Your Score | Friend posts higher score | Immediate |
| Re-engagement (24h lapse) | No play in 24 hours | Player's historical session time |
| New Skin Available | Shop update | Weekly Friday |
| Achievement Unlocked | Triggered by game | Immediate |
| Limited-Time Offer | LiveOps sale event | Friday/Sunday afternoon |
| Personal Best Beaten | New high score set | Immediately after session |

**Push Primer Pattern (iOS only):**
Before triggering the iOS system permission dialog, show an in-app dialog explaining the value:
"Get notified when your daily challenge is ready and when friends beat your score."
Show this primer only after the player's 3rd game over (not on first launch). This increases opt-in rate from ~35% to ~60%.

**Guardrails:**
- Maximum 1 notification per day per player
- Minimum 8 hours between any two notifications
- Never send during active session (use FCM data messages to detect session state)
- Maximum 2–3 notifications per week total across all categories

**Behavioral Targeting:**
Use session timestamp history (stored locally) to identify the player's typical play time.
Send re-engagement notifications within ±1 hour of that time for 2x open rate vs generic timing.

### 5.5 Network Awareness

```typescript
// hooks/useNetwork.ts
import NetInfo from '@react-native-community/netinfo';

// Handle offline mode gracefully:
// - Local high score still works offline
// - Leaderboard shows cached data
// - Ads may not load (show placeholder)
// - Analytics queued for later
// - IAP requires connection (show error)
```

### 5.6 Orientation & Safe Areas

- Lock to **portrait** orientation only
- Handle notch / Dynamic Island with `react-native-safe-area-context`
- Handle different aspect ratios: 19.5:9, 20:9, 16:9
- Game canvas scales to fill screen

### 5.7 Battery & Memory Awareness

- On low memory warning: reduce particle effects, clear asset cache
- On thermal warning (iOS): drop target FPS from 60 to 30
- On low battery (<15%): notify user, pause non-essential background tasks

---

## 6. Game Features

### 6.1 Scoring

```typescript
// game/systems/ScoreSystem.ts
interface ScoreSystem {
  currentScore: number;
  multiplier: number;           // 1x default, up to 3x with ability
  sessionCoins: number;

  incrementOnPassObstacle(): void;     // +1 per obstacle gap cleared
  incrementOnCoinCollect(): void;      // +small bonus
  applyMultiplier(mult: number): void;
  checkMilestone(): void;              // Trigger animation at 10, 50, 100, etc.
}
```

Score milestones trigger:
- Animated score counter "pop"
- Brief particle burst
- Sound effect

### 6.2 High Score System

- Local high score stored in AsyncStorage
- Cloud high score synced to Firestore (if signed in)
- "New Best!" animation when beaten
- Persistent across app reinstalls (if cloud sync active)

### 6.3 Pause System

- Pause overlay shown on button tap or app backgrounding
- Physics engine completely halted
- Background music paused
- Semi-transparent dark overlay with blur effect
- Options: Resume, Restart, Settings, Quit

### 6.4 Tutorial / Onboarding (FTUE)

**First 60 Seconds Rule:** Player must experience core loop (flap → die → retry) within 60 seconds of first launch. Zero permission prompts, zero account creation, zero loading screens before first gameplay.

**First 15 Minutes Drip System:**
| Time | Event |
|---|---|
| 0:00 | Immediate gameplay (tap to start, no splash after logo) |
| 0:30–1:00 | First coin arc (extra slow, nearly impossible to miss) |
| 2:00 | Coin counter highlighted in HUD — first coin collected |
| 5:00 | "Shop preview" toast: "You have 12 coins! Visit the Shop to unlock skins." |
| 8:00 | Leaderboard unlocked nudge (after 5th game) |
| 10:00 | First rewarded ad offer (not before this point) |

**Tutorial Steps (first launch):**
1. Single tapping-hand animation for 2 seconds — then immediately enter live gameplay (no text explanation)
2. Bird shown hovering with gentle bounce — tap to begin
3. First 3 obstacles: 180% normal gap width
4. First 3 coins: fly toward player (low speed, nearly guaranteed collect)
5. "Tap to jump!" hint shown for 4 seconds then auto-dismissed
6. After first death: "Tip: Tap quickly for short hops!" toast
7. Tutorial flag stored in AsyncStorage — never shown again

**FTUE Ad Grace Period:**
- Zero interstitial ads during the first 5 games
- First interstitial only after player has died at least 5 times AND scored at least 1 point
- Never show an ad during the FTUE

**Account Creation (Optional, Gated by Engagement):**
- Do not prompt for Google sign-in on first launch
- Show sign-in prompt after: player achieves their 3rd personal best OR opens leaderboard
- Message: "Sign in to save your progress and compete globally."
- Anonymous play continues fully without sign-in

**FTUE Analytics Events (Required for optimization):**
```typescript
tutorial_started
first_flap
first_death
first_retry         // Players who retry once have 3x higher D1 retention
first_coin_collected
shop_first_opened
session_five_minutes
ftue_completed      // After 5th game
```

### 6.5 Game Over Sequence

```
1. Collision detected
2. Slow-motion effect (0.3x speed) for 0.4 seconds
3. Screen shake (medium intensity, 300ms)
4. Death sound + feather particle burst
5. Bird falls off screen (physics continues briefly)
6. Game over panel slides up from bottom
7. Display: score, coins earned, new best (if applicable)
8. Show: Retry, Continue (ad), Share, Quit
```

---

## 7. Audio System

### 7.1 Audio Architecture

```typescript
// services/AudioService.ts

class AudioService {
  private backgroundMusic: Sound | null = null;
  private sfxPool: Map<string, Sound[]> = new Map();

  masterVolume: number = 1.0;   // 0.0 – 1.0
  musicVolume: number = 0.6;
  sfxVolume: number = 1.0;
  isMuted: boolean = false;

  async init(): Promise<void>;
  async playMusic(track: MusicTrack, loop: boolean): Promise<void>;
  pauseMusic(): void;
  resumeMusic(): void;
  stopMusic(): void;
  crossfadeTo(track: MusicTrack, duration: number): Promise<void>;
  async playSFX(name: SFXName, options?: SFXOptions): Promise<void>;
  preloadAll(): Promise<void>;
  unloadAll(): void;
  setMasterVolume(v: number): void;
}
```

### 7.2 Required Audio Assets

**Background Music**
| File | Usage | Duration | Loop |
|---|---|---|---|
| `menu_bg.mp3` | Main menu | 60s | Yes |
| `game_bg.mp3` | Gameplay | 90s | Yes |

**Sound Effects**
| File | Trigger | Duration |
|---|---|---|
| `flap.wav` | Every tap/jump | ~80ms |
| `coin.wav` | Coin collected | ~150ms |
| `crash.wav` | Hit obstacle | ~400ms |
| `button_click.wav` | Any button press | ~60ms |
| `score_milestone.wav` | Score milestone (10, 50, 100...) | ~300ms |
| `whoosh.wav` | Game restart / transition | ~200ms |
| `ability_activate.wav` | Ability used | ~300ms |
| `slow_motion.wav` | Slow-mo ability | ~500ms |
| `shield_hit.wav` | Shield absorbs hit | ~250ms |
| `countdown.wav` | 3-2-1 before start | ~1s |

### 7.3 Audio Interruption Handling

```typescript
// iOS: Handle AVAudioSession interruptions
// Android: Handle AudioFocus changes

onPhoneCall: () => {
  audioService.pauseMusic();
  // Do NOT resume automatically — wait for user to return
};

onInterruptionEnd: () => {
  if (wasPlayingBeforeInterruption) {
    audioService.resumeMusic();
  }
};
```

### 7.4 Silent Mode Behavior (iOS)

- Respect hardware mute switch
- If device is on silent: no audio plays automatically
- User can override in settings: "Play sound even on silent"
- Haptic feedback remains active even in silent mode

### 7.5 Audio Settings

In Settings Screen:
- Master Volume slider (0–100%)
- Music Volume slider (0–100%)
- SFX Volume slider (0–100%)
- Toggle: Music On/Off
- Toggle: SFX On/Off
- Toggle: Play sound on silent (iOS)

All settings persisted in AsyncStorage.

---

## 8. Animation System

### 8.1 Bird Animations

```typescript
// Components: Bird.tsx with Reanimated

// 1. Flap animation — triggered on each tap
const birdRotation = useSharedValue(0);
const flapAnimation = () => {
  birdRotation.value = withSequence(
    withTiming(-25, { duration: 80 }),
    withTiming(0, { duration: 120 })
  );
};

// 2. Fall rotation — bird tilts nose-down as it falls
// Tied to velocityY: higher downward velocity = more nose-down rotation

// 3. Death animation
const deathAnimation = () => {
  // Scale up briefly (impact), then fall off screen
};
```

### 8.2 Parallax Background

3-layer parallax scrolling:
- Layer 1 (far): Sky gradient + clouds — moves at 0.2x game speed
- Layer 2 (mid): Distant cityscape / mountains — moves at 0.5x game speed
- Layer 3 (near): Ground tiles — moves at 1.0x game speed

```typescript
// Background.tsx
// Each layer uses an Animated.Value tied to game scroll position
// Loop seamlessly using modulo on position
```

### 8.3 Screen Shake

```typescript
// utils/animations.ts
export const screenShake = (
  intensity: number = 1.0,
  duration: number = 300
) => {
  // intensity: 0.0 (none) – 1.0 (heavy)
  // Uses Reanimated withSequence + withTiming on translateX/Y
  // Decays exponentially over duration
};
```

Triggered on:
- Collision / death (medium, 300ms)
- Shield hit (light, 150ms)
- Score milestone (very light, 100ms)

### 8.4 Slow Motion Effect

```typescript
// game/engine/GameLoop.ts
let timeScale = 1.0;

const triggerSlowMotion = (scale: number, duration: number) => {
  timeScale = scale;                    // e.g., 0.3 for 30% speed
  // Physics delta time multiplied by timeScale
  // Audio pitch optionally lowered to match
  setTimeout(() => {
    // Ease back to 1.0 smoothly
    animateTimeScaleBackToNormal();
  }, duration);
};
```

### 8.5 Particle System

```typescript
// components/game/ParticleSystem.tsx

interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;       // 0.0 – 1.0
  maxLife: number;
  size: number;
  color: string;
  opacity: Animated.Value;
}

// Emitter types:
// - CoinCollect: gold sparkle burst (8 particles, fast)
// - Death: feather burst (12 particles, physics-affected)
// - Milestone: confetti burst (20 particles)
// - Trail: behind bird when ability active (3 particles/frame)

// Pool size limit: max 100 active particles at once
// Use object pooling to avoid GC pressure
```

### 8.6 UI Animations

- Buttons: scale to 0.95 on press, bounce back on release (Reanimated spring)
- Score counter: animated digit roll on increment
- Shop items: entrance animation (slide in + fade, staggered)
- Leaderboard rows: stagger animation on first render
- Modal / panel: spring slide-in from bottom
- Game over panel: delayed entrance (0.6s after death)

### 8.7 Coin Collect Animation

When coin collected:
1. Coin scales up to 1.3x
2. Fades out over 150ms
3. "+1" text floats upward and fades out
4. Particle sparkle burst at coin position

### 8.8 HUD Animations

- Score: bold number, animates (rubber-band scale) on each change
- Coin counter in top-right: slides to show increments
- Ability bar: pulse glow when ability ready

---

## 9. Physics Engine

### 9.1 Physics Configuration

```typescript
// game/constants/PhysicsConfig.ts

export const PHYSICS = {
  GRAVITY: 0.65,              // units per frame² (downward)
  FLAP_IMPULSE: -12.5,        // upward velocity on tap (negative = up)
  MAX_FALL_SPEED: 14.0,       // terminal velocity (downward)
  MAX_RISE_SPEED: -15.0,      // max upward velocity
  AIR_RESISTANCE: 0.99,       // velocity multiplier per frame

  BIRD_WIDTH: 44,             // collision box
  BIRD_HEIGHT: 32,

  GRAVITY_ZONE_HEAVY: 1.5,    // multiplier when in heavy zone
  GRAVITY_ZONE_ZERO: 0.0,
  GRAVITY_ZONE_REVERSE: -0.65,

  OBSTACLE_SPEED_BASE: 3.5,   // pixels per frame (base)
  OBSTACLE_SPEED_MAX: 7.0,

  COIN_MAGNET_RADIUS: 80,     // px — when coin magnet ability active
};
```

### 9.2 Physics Loop

```typescript
// game/engine/PhysicsSystem.ts

const updatePhysics = (delta: number, timeScale: number) => {
  const dt = delta * timeScale;

  // Apply gravity
  player.vy += PHYSICS.GRAVITY * dt;

  // Clamp velocity
  player.vy = Math.min(player.vy, PHYSICS.MAX_FALL_SPEED);
  player.vy = Math.max(player.vy, PHYSICS.MAX_RISE_SPEED);

  // Apply gravity zone modifiers
  if (player.inGravityZone) {
    player.vy += getGravityZoneModifier(player.gravityZone) * dt;
  }

  // Update position
  player.y += player.vy * dt;

  // Move obstacles
  obstacles.forEach(obs => {
    obs.x -= obstacleSpeed * dt;
    if (obs.isMoving) {
      obs.y += obs.moveVelocity * dt;
      // Bounce off top/bottom bounds
    }
  });

  // Move coins
  coins.forEach(coin => coin.x -= obstacleSpeed * dt);
};
```

### 9.3 Collision Detection

```typescript
// game/engine/CollisionSystem.ts

// AABB (Axis-Aligned Bounding Box) collision
const checkAABB = (a: Rect, b: Rect): boolean => {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
};

// Forgiving hitbox: use 85% of visual size for collision
// Makes game feel fair, not cheap

const checkPlayerObstacleCollision = (): boolean => {
  const playerHitbox = getShrunkHitbox(player, 0.85);
  return obstacles.some(obs => checkAABB(playerHitbox, obs));
};

// Coin collection uses circle proximity check (more natural feel)
const checkCoinCollection = (coin: Coin): boolean => {
  const dist = getDistance(player.center, coin.center);
  return dist < (PHYSICS.COIN_MAGNET_RADIUS / 2);
};
```

### 9.4 Boundary Detection

- Top boundary: bird hits ceiling → die
- Bottom boundary: bird hits ground → die (ground also scrolls)
- Left/right: obstacles and coins despawn when off-screen left

---

## 10. State Management

### 10.1 Store Structure (Zustand)

```typescript
// store/index.ts — using Zustand for simplicity + performance

interface GameStore {
  // Game state
  gamePhase: 'idle' | 'tutorial' | 'playing' | 'paused' | 'game_over';
  score: number;
  sessionCoins: number;
  multiplier: number;

  // Player
  playerY: number;
  playerVY: number;
  isAlive: boolean;
  activeAbility: AbilityType | null;
  abilityTimer: number;

  // Progress
  highScore: number;
  totalCoins: number;
  unlockedSkins: string[];
  equippedSkin: string;
  achievements: Achievement[];

  // Settings
  musicVolume: number;
  sfxVolume: number;
  isMuted: boolean;
  hapticEnabled: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';

  // Leaderboard
  globalRank: number | null;
  leaderboardCache: LeaderboardEntry[];
  leaderboardLastFetched: number;

  // Actions
  startGame(): void;
  pauseGame(): void;
  resumeGame(): void;
  endGame(): void;
  playerJump(): void;
  addScore(points: number): void;
  collectCoin(): void;
  activateAbility(type: AbilityType): void;
  updateSettings(patch: Partial<Settings>): void;
}
```

### 10.2 Separation of Concerns

- Physics state (position, velocity) — **NOT** in React state; managed in game loop variables for performance
- UI state (score display, menus) — Zustand store, synced to React re-renders
- Persistent state (high score, coins) — AsyncStorage, loaded on app launch

---

## 11. Data Storage & Persistence

### 11.1 AsyncStorage Schema

```typescript
// services/StorageService.ts

const STORAGE_KEYS = {
  HIGH_SCORE: '@sky_pulse:high_score',
  TOTAL_COINS: '@sky_pulse:total_coins',
  TOTAL_GEMS: '@sky_pulse:total_gems',
  EQUIPPED_SKIN: '@sky_pulse:equipped_skin',
  UNLOCKED_SKINS: '@sky_pulse:unlocked_skins',
  ACTIVE_ABILITY: '@sky_pulse:active_ability',
  SETTINGS: '@sky_pulse:settings',
  TUTORIAL_DONE: '@sky_pulse:tutorial_done',
  FIRST_LAUNCH: '@sky_pulse:first_launch',
  LAST_DAILY_ATTEMPT: '@sky_pulse:last_daily_attempt',
  DAILY_ATTEMPTS_LEFT: '@sky_pulse:daily_attempts_left',
};
```

### 11.2 SQLite Schema

```sql
-- Player statistics
CREATE TABLE player_stats (
  id INTEGER PRIMARY KEY,
  games_played INTEGER DEFAULT 0,
  total_score INTEGER DEFAULT 0,
  total_coins_collected INTEGER DEFAULT 0,
  total_playtime_seconds INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0
);

-- Session history (last 50 sessions)
CREATE TABLE game_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  score INTEGER,
  coins_collected INTEGER,
  duration_seconds INTEGER,
  obstacles_cleared INTEGER,
  skin_used TEXT,
  ability_used TEXT,
  date INTEGER  -- Unix timestamp
);

-- Achievements
CREATE TABLE achievements (
  id TEXT PRIMARY KEY,
  name TEXT,
  is_unlocked INTEGER DEFAULT 0,
  progress INTEGER DEFAULT 0,
  target INTEGER,
  unlocked_date INTEGER
);
```

### 11.3 Cloud Sync (Firestore)

Data synced when user is signed in:
```
/users/{userId}/
  profile: { username, avatarId, joinDate }
  scores: { highScore, totalCoins, totalGems }
  progress: { unlockedSkins[], achievements[] }

/leaderboard/global/entries/{entryId}
  { userId, score, timestamp, username, skin }

/daily_challenge/{dateStr}/attempts/{userId}
  { score, attempts, bestScore }
```

### 11.4 Save Data Versioning

```typescript
// Always store a version number with save data
const SAVE_VERSION = 2;

const migrateSave = (data: any, fromVersion: number) => {
  if (fromVersion < 2) {
    // Migrate v1 → v2: add gems field
    data.totalGems = 0;
  }
  return data;
};
```

---

## 12. UI & Screen Design

### 12.1 Screen Inventory

| Screen | Description |
|---|---|
| SplashScreen | App icon + loading bar, preload assets |
| MainMenuScreen | Logo, Play, Leaderboard, Shop, Settings |
| GameScreen | Full-screen game canvas + HUD |
| GameOverScreen | Score, coins, best, retry/share/continue |
| LeaderboardScreen | Global / Daily / Friends tabs |
| ShopScreen | Skins, Abilities, Gems, Remove Ads, Season Pass |
| AchievementsScreen | List of all achievements + progress |
| SettingsScreen | Audio, Graphics, Notifications, Privacy, Reduce Animations |
| DailyChallengeScreen | Today's challenge + attempt count |
| PlayerProfileScreen | Stats, equipped skin, friend list, share card |

### 12.2 HUD Layout (GameScreen)

```
┌─────────────────────────────────────┐
│  ⏸️ PAUSE    🏆 1,250    🪙 23      │  ← top bar
│                                     │
│                                     │
│           [GAME CANVAS]             │
│                                     │
│                                     │
│  SCORE: 47        [ABILITY ICON]    │  ← bottom HUD
└─────────────────────────────────────┘
```

### 12.3 Game Over Screen Layout

```
┌─────────────────────────────────────┐
│                                     │
│           GAME OVER                 │
│                                     │
│      Your Score:  🏆 47             │
│      Best Score:  ⭐ 102            │
│      Coins:       🪙 +8             │
│                                     │
│    ┌────────┐    ┌─────────────┐    │
│    │ RETRY  │    │ 📺 CONTINUE │    │
│    └────────┘    └─────────────┘    │
│                                     │
│         📤 Share My Score           │
└─────────────────────────────────────┘
```

### 12.4 Design System

```typescript
// Color Palette
const COLORS = {
  primary: '#4FC3F7',     // Sky blue
  accent: '#FFD600',      // Gold
  danger: '#FF5252',      // Red
  success: '#69F0AE',     // Green
  background: '#1A1A2E',  // Dark navy
  surface: '#16213E',     // Card background
  text: '#FFFFFF',
  textMuted: '#B0BEC5',
};

// Typography
const FONTS = {
  heading: 'Nunito-ExtraBold',
  body: 'Nunito-Regular',
  score: 'Orbitron-Bold',    // Digital/game feel for score
};

// Spacing scale: 4, 8, 12, 16, 24, 32, 48px
```

### 12.5 Responsive Layout

- Use `Dimensions.get('window')` for screen size
- Calculate all game positions as percentages of screen dimensions
- Safe area insets via `useSafeAreaInsets()`
- Minimum tap target: 44pt × 44pt (iOS) / 48dp × 48dp (Android)

---

## 13. Monetization

### 13.1 Revenue Streams

| Type | Description | Expected Contribution |
|---|---|---|
| Rewarded Ads | Continue game once after death | 35% |
| Interstitial Ads | Between games (max 1 per 3 games, 5-game grace period) | 20% |
| Remove Ads IAP | One-time $2.99 purchase | 12% |
| Starter Pack | One-time $0.99 (500 gems + exclusive skin, hours 4–8) | 8% |
| Gem Packs | 50 gems/$0.99, 250/$3.99, 1000/$9.99 | 12% |
| Season Pass | $3.99 per 8-week season | 8% |
| Zen Mode IAP | $0.99 one-time unlock | 3% |
| Skin Bundles | Cosmetic skin packs | 2% |

**Ad Grace Period Rules:**
- No interstitials during first 5 games (FTUE protection)
- No interstitials if player has not yet scored at least 1 point
- No rewarded ad offer if player just purchased Remove Ads (they still see voluntary rewarded ads)
- Rewarded ads remain available after Remove Ads purchase (players want them for coin/continue value)

**eCPM Benchmarks (US market, 2026):**
- Rewarded Video: $19.63 iOS / $16.49 Android
- Interstitial: $14.32 iOS / $14.08 Android
- Banner: $0.50 iOS / $0.30 Android (implement only if easy; low ROI)

**Mediation Layer:**
Use Google AdMob mediation with at minimum these demand partners:
- Google AdMob (primary)
- Meta Audience Network
- Unity Ads
- AppLovin MAX (or use MAX as the mediation layer itself)
Mediation waterfall increases fill rate to 90%+ and increases effective eCPM 30–50% vs single network.

### 13.2 Ad Implementation

```typescript
// services/AdService.ts

class AdService {
  private rewardedAd: RewardedAd;
  private interstitialAd: InterstitialAd;
  private bannerVisible: boolean = false;

  // Load ads in advance (not on demand)
  preloadRewarded(): void;
  preloadInterstitial(): void;

  showRewarded(): Promise<boolean>;     // Returns true if reward earned
  showInterstitial(): void;             // Only if conditions met

  // Business rules
  canShowInterstitial(): boolean {
    return (
      this.gameCount >= 3 &&             // After 3+ games
      this.secondsSinceLastAd >= 60 &&   // 60s cooldown
      !this.adsRemoved                   // Not paid to remove ads
    );
  }
}
```

### 13.3 In-App Purchases

```typescript
// services/IAPService.ts

const PRODUCTS = {
  REMOVE_ADS: 'com.skypulse.remove_ads',      // Non-consumable, $2.99
  GEMS_50: 'com.skypulse.gems_50',            // Consumable, $0.99
  GEMS_250: 'com.skypulse.gems_250',          // Consumable, $3.99
  GEMS_1000: 'com.skypulse.gems_1000',        // Consumable, $9.99
  SKIN_PACK_NEON: 'com.skypulse.skin_neon',   // Non-consumable, $1.99
};

// ALWAYS verify receipts server-side (Firebase Function)
// NEVER grant items solely based on client receipt
```

### 13.4 Ad-Free Experience

If user purchases "Remove Ads":
- No interstitial ads ever
- No banner ads
- Rewarded ads still available voluntarily (for continues)
- Badge "Ad-Free" shown on profile
- Persist flag in Keychain (not tamperable via AsyncStorage clear)

---

## 14. Backend & Cloud Services

### 14.1 Firebase Setup

```
Firebase Project: sky-pulse-production
├── Authentication (Anonymous + Google)
├── Firestore Database
├── Remote Config
├── Analytics
├── Crashlytics
├── Performance Monitoring
├── Cloud Functions (Node.js 18)
└── Cloud Messaging
```

### 14.2 Firestore Data Model

```
/leaderboard/
  global/
    entries/
      {entryId}: { userId, score, timestamp, username, skin }
    metadata: { totalEntries, lastUpdated }

/users/
  {userId}/
    profile: { username, avatarId, joinDate, country }
    stats: { highScore, totalCoins, totalGems, gamesPlayed }
    progress: { unlockedSkins, achievements, equippedSkin }
    purchases: { removedAds, gemsHistory[] }

/daily_challenge/
  {YYYY-MM-DD}/
    config: { obstacleSeed, difficultyMultiplier }
    entries/
      {userId}: { bestScore, attempts, completedAt }

/achievements/
  {achievementId}: { name, description, icon, target, tier }
```

### 14.3 Firebase Remote Config

Keys that can be changed without app update:

```json
{
  "obstacle_speed_multiplier": 1.0,
  "gap_size_base": 220,
  "ad_frequency_games": 3,
  "ad_cooldown_seconds": 60,
  "coin_spawn_rate": 0.4,
  "show_daily_challenge": true,
  "leaderboard_enabled": true,
  "event_bonus_multiplier": 1.0,
  "rewarded_ad_continue_enabled": true
}
```

### 14.4 Cloud Functions

```typescript
// functions/src/index.ts

// Validate and write leaderboard score
export const submitScore = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new Error('Unauthenticated');
  // Validate score range (no impossibly high scores)
  // Verify no duplicate submission in past 5s
  // Write to Firestore
});

// Verify IAP receipt
export const verifyPurchase = functions.https.onCall(async (data, context) => {
  // Forward to Apple/Google APIs
  // Grant product if valid
});

// Seed daily challenge
export const seedDailyChallenge = functions.pubsub
  .schedule('0 0 * * *')  // Midnight UTC
  .onRun(async () => {
    // Generate deterministic obstacle layout from date seed
    // Write to /daily_challenge/{today}
  });
```

---

## 15. Analytics & Crash Reporting

### 15.1 Firebase Analytics Events

```typescript
// services/AnalyticsService.ts

// All analytics calls should be non-blocking and silent on failure

const EVENTS = {
  // FTUE funnel (critical — track every step)
  TUTORIAL_STARTED: 'tutorial_started',
  FIRST_FLAP: 'first_flap',
  FIRST_DEATH: 'first_death',
  FIRST_RETRY: 'first_retry',         // Players who retry have 3x higher D1 retention
  FIRST_COIN_COLLECTED: 'first_coin_collected',
  SHOP_FIRST_OPENED: 'shop_first_opened',
  SESSION_FIVE_MINUTES: 'session_five_minutes',
  FTUE_COMPLETED: 'ftue_completed',   // After 5th game

  // Session
  APP_OPEN: 'app_open',
  TUTORIAL_START: 'tutorial_start',
  TUTORIAL_COMPLETE: 'tutorial_complete',

  // Gameplay
  GAME_START: 'game_start',
  GAME_OVER: 'game_over',             // params: { score, coins, duration, obstacle_count }
  OBSTACLE_CLEARED: 'obstacle_cleared',
  COIN_COLLECTED: 'coin_collected',
  ABILITY_USED: 'ability_used',       // params: { type }
  CONTINUE_USED: 'continue_used',     // params: { method: 'ad' | 'gem' }
  GHOST_RUN_BEATEN: 'ghost_run_beaten', // params: { old_best, new_best }

  // Milestones
  SCORE_MILESTONE: 'score_milestone', // params: { milestone: 10|50|100 }
  HIGH_SCORE: 'new_high_score',       // params: { score }

  // Monetization
  AD_SHOWN: 'ad_shown',               // params: { type: 'rewarded'|'interstitial' }
  AD_REWARD_EARNED: 'ad_reward_earned',
  STARTER_PACK_SHOWN: 'starter_pack_shown',
  STARTER_PACK_PURCHASED: 'starter_pack_purchased',
  PURCHASE_INITIATED: 'purchase_initiated',
  PURCHASE_COMPLETE: 'purchase_complete', // params: { item, price }
  SEASON_PASS_VIEWED: 'season_pass_viewed',
  SEASON_PASS_PURCHASED: 'season_pass_purchased',

  // Social
  LEADERBOARD_VIEWED: 'leaderboard_viewed', // params: { tab: 'global'|'friends'|'daily' }
  SCORE_SHARED: 'score_shared',       // params: { platform }
  SCORE_CLIP_SHARED: 'score_clip_shared', // params: { platform }
  REFERRAL_SENT: 'referral_sent',
  REFERRAL_CONVERTED: 'referral_converted',
  DAILY_CHALLENGE_ATTEMPTED: 'daily_challenge_attempted',
  DAILY_CHALLENGE_COMPLETED: 'daily_challenge_completed',
  PROFILE_VIEWED: 'profile_viewed',   // params: { own: boolean }

  // LiveOps
  EVENT_STARTED: 'liveops_event_started', // params: { event_name }
  WEEKLY_SKIN_CLAIMED: 'weekly_skin_claimed',
  EXPERIMENT_EXPOSURE: 'experiment_exposure', // params: { experiment_key, variant }
};
```

### 15.5 MMP (Mobile Measurement Partner) Integration

For any paid UA spend, integrate **Tenjin** (recommended for indie/bootstrapped) or **AppsFlyer** (enterprise):

```typescript
// Must be initialized before first ad request and before Firebase Analytics
// Tenjin SDK: npm install react-native-tenjin
import Tenjin from 'react-native-tenjin';

const initMMP = async () => {
  await Tenjin.initialize('YOUR_SDK_KEY');
  // Log purchase events for ROAS calculation
  // Log custom events for cohort analysis
};
```

Without an MMP, you cannot measure which UA channel (Facebook, Google, TikTok, organic) produces profitable installs. Do not spend a dollar on paid UA without this in place.

### 15.6 Weekly Analytics Review Checklist

Run this review every Monday morning:

1. D1 retention for cohorts from the prior 7 days (is FTUE working?)
2. D7 retention trending (is meta-loop engaging?)
3. ARPDAU trend (is monetization improving?)
4. Crash-free session rate (is the build stable?) — target 99.95%+
5. Top FTUE drop-off points (where are new players leaving?)
6. Daily challenge completion rate — target 40%+ of DAU
7. Ghost run beaten rate (are players returning to beat their best?)
8. Any Remote Config A/B test reaching statistical significance?

### 15.2 User Properties

```typescript
analytics().setUserProperties({
  device_tier: getDeviceTier(),        // 'high' | 'mid' | 'low'
  has_removed_ads: hasRemovedAds,
  skin_count: String(unlockedSkins.length),
  account_type: isAnonymous ? 'anonymous' : 'google',
  country: deviceLocale.country,
});
```

### 15.3 Crashlytics Setup

```typescript
// Log non-fatal errors
crashlytics().recordError(new Error('Physics NaN detected'));
crashlytics().log(`Game state: ${JSON.stringify(gameState)}`);
crashlytics().setAttributes({
  score: String(currentScore),
  skin: equippedSkin,
  ability: activeAbility,
});
```

### 15.4 Performance Traces

```typescript
// Trace game loop performance
const trace = perf().newTrace('game_frame');
trace.start();
// ... run physics, render frame
trace.stop();

// Trace asset preload
const loadTrace = perf().newTrace('asset_preload');
loadTrace.start();
await preloadAllAssets();
loadTrace.stop();
```

---

## 16. Social Features

### 16.1 Leaderboard

```typescript
// Leaderboard tabs
type LeaderboardTab = 'global' | 'daily' | 'friends';

// Pagination: fetch top 100, with player's own rank always visible
// Update frequency: global refreshes every 60 seconds
// Offline: show last cached data with "Last updated X min ago"

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  skin: string;           // Show their equipped skin thumbnail
  timestamp: number;
  isCurrentUser: boolean;
}
```

### 16.2 Score Sharing

```typescript
// Generates a share card image using react-native-view-shot
// Then shares via react-native-share

const shareScore = async (score: number) => {
  const image = await captureRef(shareCardRef, { format: 'png', quality: 0.95 });
  await Share.open({
    title: 'Sky Pulse Score',
    message: `I scored ${score} in Sky Pulse! Can you beat me? 🐦`,
    url: `file://${image}`,
  });
  analytics().logEvent(EVENTS.SCORE_SHARED, { platform: 'generic' });
};
```

Share card design:
- Game logo
- Player score (large, bold)
- "Can you beat me?" tagline
- App store download link
- Player's equipped bird skin

### 16.3 Achievements System

```typescript
// 20 achievements total

const ACHIEVEMENTS = [
  { id: 'first_flight', name: 'First Flight', desc: 'Play your first game', target: 1 },
  { id: 'score_10', name: 'Getting Warmed Up', desc: 'Score 10 points', target: 10 },
  { id: 'score_50', name: 'Fifty Feels Good', desc: 'Score 50 points', target: 50 },
  { id: 'score_100', name: 'Triple Digits', desc: 'Score 100 points', target: 100 },
  { id: 'coins_100', name: 'Coin Hoarder', desc: 'Collect 100 coins total', target: 100 },
  { id: 'games_10', name: 'Dedicated', desc: 'Play 10 games', target: 10 },
  { id: 'games_100', name: 'Addict', desc: 'Play 100 games', target: 100 },
  { id: 'use_ability', name: 'Power Up', desc: 'Use an ability for the first time', target: 1 },
  { id: 'daily_7', name: 'Week Warrior', desc: 'Complete daily challenge 7 days in a row', target: 7 },
  { id: 'skin_5', name: 'Fashion Birdie', desc: 'Unlock 5 skins', target: 5 },
  // ... 10 more
];
```

---

## 17. Performance Optimization

### 17.1 Target Performance Metrics

| Metric | Target |
|---|---|
| Frame rate | 60 FPS stable |
| Cold launch time | < 3 seconds |
| Warm launch time | < 1 second |
| Memory usage | < 150 MB |
| App bundle size | < 60 MB |
| Physics loop time | < 4 ms per frame |
| Render time | < 12 ms per frame |
| Audio latency (tap → sound) | < 50 ms |

### 17.2 Rendering

- Game entities rendered via `react-native-game-engine` canvas
- Static UI elements (score, buttons) use standard React Native components
- Never update React state from within the 60Hz physics loop
- Use refs for physics state, only sync to React state for display updates

### 17.3 Object Pooling

```typescript
// Reuse obstacle and coin objects instead of creating/destroying
class ObjectPool<T> {
  private pool: T[] = [];
  private factory: () => T;

  get(): T {
    return this.pool.pop() ?? this.factory();
  }

  release(obj: T): void {
    this.pool.push(obj);
  }
}
```

### 17.4 Low-End Device Mode

Detect device tier at startup:

```typescript
const getDeviceTier = (): 'high' | 'mid' | 'low' => {
  const ram = DeviceInfo.getTotalMemorySync();
  if (ram > 6e9) return 'high';
  if (ram > 3e9) return 'mid';
  return 'low';
};
```

On `low` tier:
- Disable particle effects
- Disable parallax layers 2 and 3
- Disable screen shake
- Target 30 FPS
- Reduce audio simultaneous channels

### 17.5 Asset Management

- Sprite atlases: combine related sprites into single image files
- Audio: MP3 for music (compressed), WAV for SFX (low latency)
- Images: WebP format for UI assets (smaller file size)
- Lazy load leaderboard/shop assets
- Pre-cache critical game assets during splash screen

---

## 18. Accessibility

### 18.1 Touch & Motor

- All interactive elements minimum 44x44pt tap target
- Game input: single tap only (no complex gestures)
- Pause button clearly accessible during gameplay
- Alternative: volume buttons can pause game (optional setting)

### 18.2 Visual

```xml
<!-- Every button must have accessibilityLabel -->
<Pressable
  accessibilityLabel="Jump — tap to make the bird flap upward"
  accessibilityRole="button"
  accessibilityHint="The bird will fly upward when you tap"
>
```

- Minimum text size: 14sp
- Score text: 24sp minimum, high contrast
- All information conveyed by color must have secondary indicator

### 18.3 Color Blindness Support

Settings option: Color Vision Mode
- Normal (default)
- Deuteranopia (red-green)
- Protanopia (red-green)
- Tritanopia (blue-yellow)

Obstacles and coins must be distinguishable in all modes.

### 18.4 Audio Accessibility

- All collision/score events also trigger haptic feedback
- Visual score increment visible without audio
- Screen reader announces score and game over

### 18.5 Cognitive Accessibility

- Tutorial skippable but not hidden
- Settings are clearly labeled
- Consistent layout — nothing moves unexpectedly in menus
- No time-limited decisions in menus (timed decisions in gameplay only)

---

## 19. Security

### 19.1 Score Integrity

```typescript
// Cloud Function validates score on submission
const MAX_SCORE_PER_MINUTE = 120;  // If score > this per minute of gameplay, reject

const validateScore = (score: number, durationSeconds: number): boolean => {
  const scorePerMinute = (score / durationSeconds) * 60;
  return scorePerMinute <= MAX_SCORE_PER_MINUTE;
};
```

### 19.2 API Security

- All Firebase calls authenticated (at minimum anonymous user)
- Firestore security rules prevent users from reading other users' private data
- Rate limiting on score submission (max 1 per 30 seconds)
- API keys stored in `.env` files, never in source code

### 19.3 Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can only write to their own document
    match /users/{userId}/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    // Leaderboard — write via Cloud Function only (service account)
    match /leaderboard/{document=**} {
      allow read: if request.auth != null;
      allow write: if false;  // Only Cloud Functions can write
    }
  }
}
```

### 19.4 IAP Security

- Receipt validation done server-side via Cloud Function
- Never grant gems/items based solely on client data
- Store proof of purchase in Firestore with receipt hash

### 19.5 Data Privacy

- Anonymous authentication by default (no PII required to play)
- If user links Google account: email stored, disclosed in Privacy Policy
- GDPR: "Delete My Data" option in Settings
- COPPA: Game rated 4+, no collection of data from under-13 users

---

## 20. Testing Strategy

### 20.1 Unit Tests (Jest)

```typescript
// __tests__/unit/physics.test.ts
describe('PhysicsSystem', () => {
  test('gravity increases downward velocity', () => { /* */ });
  test('flap applies negative Y impulse', () => { /* */ });
  test('velocity clamped at terminal velocity', () => { /* */ });
  test('AABB collision detected correctly', () => { /* */ });
  test('AABB miss detected correctly', () => { /* */ });
});

describe('ScoreSystem', () => {
  test('score increments on obstacle pass', () => { /* */ });
  test('multiplier correctly applied', () => { /* */ });
  test('milestone triggered at correct values', () => { /* */ });
});
```

Coverage targets:
- Physics/collision logic: 90%+
- Score/progression logic: 85%+
- Storage service: 80%+
- UI components: 70%+

### 20.2 Integration Tests

- Game start → first obstacle spawn → collision → game over flow
- Coin collect → balance update → store display sync
- Settings change → audio system responds
- App background → game pauses → foreground → game resumes

### 20.3 E2E Tests (Detox)

```typescript
// __tests__/e2e/game_flow.e2e.ts
describe('Game Flow', () => {
  it('should start game on tap', async () => {
    await element(by.id('start-button')).tap();
    await expect(element(by.id('game-hud'))).toBeVisible();
  });

  it('should show game over screen on death', async () => {
    // Wait for natural death or simulate collision
    await expect(element(by.id('game-over-screen'))).toBeVisible();
  });
});
```

### 20.4 Device Coverage

Minimum testing matrix:

| Device | OS |
|---|---|
| iPhone 15 Pro | iOS 17 |
| iPhone 13 mini | iOS 16 |
| iPhone SE 3rd gen | iOS 15 |
| Samsung Galaxy S23 | Android 13 |
| Google Pixel 7 | Android 13 |
| Samsung Galaxy A34 (mid-range) | Android 12 |
| Budget device (3+ years old) | Android 11 |

### 20.5 Performance Testing

- Run 30-minute continuous gameplay session: verify no memory leaks
- Measure FPS on lowest target device: must stay ≥ 30 FPS on low tier
- Audio latency measurement: tap to flap sound < 50ms
- App startup profiling: cold launch < 3s

---

## 21. App Store Submission

### 21.1 iOS App Store

**Required Assets**
- App Icon: 1024×1024 PNG (no alpha, no rounded corners)
- Screenshots: iPhone 14 Pro (1290×2796), iPhone 8 Plus (1242×2208)
- Optional: App Preview video (15–30s, MP4)

**App Metadata**
```
Name: Sky Pulse
Subtitle: Tap. Dodge. Score. (optional, 30 chars)
Category: Games → Action
Secondary: Games → Arcade
Age Rating: 4+ (no violence, no inappropriate content)
Price: Free
```

**Info.plist Requirements**
```xml
<key>NSUserNotificationsUsageDescription</key>
<string>Get reminders for daily challenges and score milestones.</string>
<key>ITSAppUsesNonExemptEncryption</key>
<false/>  <!-- Set correctly based on actual encryption use -->
```

### 21.2 Google Play Store

**Required Assets**
- App Icon: 512×512 PNG
- Feature Graphic: 1024×500 PNG
- Screenshots: min 2, max 8 per device type
- Phone: 1080×1920 minimum

**App Metadata**
```
Package: com.skypulse.game
Category: Games → Arcade
Content Rating: Everyone (IARC)
Target API: 34 (Android 14)
Minimum API: 26 (Android 8.0)
```

**Required Policies**
- Privacy Policy URL (mandatory)
- Data Safety form completed
- Sensitive permissions justified

### 21.3 Pre-Submission Checklist

- [ ] All gameplay features implemented and stable
- [ ] No crashes on startup on any target device
- [ ] Privacy Policy published and linked
- [ ] App icons prepared for all sizes
- [ ] Screenshots prepared (all required sizes)
- [ ] Version number set (start: 1.0.0)
- [ ] Build number set (start: 1)
- [ ] Analytics not violating platform policies
- [ ] Ad implementation follows platform ad policies
- [ ] IAP products created and approved in App Store Connect / Play Console
- [ ] Push notifications tested end-to-end
- [ ] Deep links tested
- [ ] Offline mode tested
- [ ] All strings localized (at minimum English)
- [ ] GDPR consent flow implemented (if targeting EU)
- [ ] No hardcoded API keys or secrets in source
- [ ] ProGuard rules configured (Android)
- [ ] Bitcode enabled (iOS)
- [ ] Release signing certificate configured

---

## 22. Growth Strategy

### 22.1 Viral Loops

**Primary Loop (Score Card):**
```
Player plays → Gets a high score → Shares score card (WhatsApp/Instagram/TikTok)
→ Friend clicks link → Downloads app → Becomes player
```
Required: social share card must be visually compelling and branded (designed like a TikTok thumbnail, not a screenshot).

**Secondary Loop (Death Clip):**
```
Player dies dramatically → Auto-generate 5-second replay clip of last 3 seconds
→ One-tap share to TikTok/Instagram Reels
→ Near-miss clips generate organic reach at zero cost
```
Implementation: record the last 3 seconds of gameplay frames using `react-native-view-shot` in a rolling buffer. On death, render and save as video/GIF.

**Tertiary Loop (Challenge Links):**
```
Player sets personal best → Tap "Challenge a Friend" button
→ Firebase Dynamic Link generated: skypulse://challenge?target=142&uid=abc
→ Friend receives link → Opens game with "Beat [PlayerName]'s score of 142" objective
→ First-time recipients must install (organic UA)
```

### 22.1a Referral System

Double-sided referral program (referrer + referee both rewarded):
- Referrer receives: 200 gems when referred user completes 5 games
- Referee receives: "Founder Bird" exclusive skin (not available elsewhere)
- Tracking: Firebase Dynamic Links with UTM parameters + referrer UID
- Referral code: short alphanumeric code generated per player (stored in Firestore)
- Cap: maximum 20 referral rewards per player (prevent abuse)

### 22.2 Retention Mechanics

| Mechanic | Frequency | Purpose |
|---|---|---|
| Daily Challenge | Every 24 hours | Return daily |
| Achievement progress | Ongoing | Long-term engagement |
| Skin unlock goal | Milestone-based | Medium-term |
| Leaderboard rank | Real-time | Competitive return |
| Push notification | Opt-in, 1/day | Reminder |

### 22.3 Smart Difficulty Curve

- Seconds 0–5: Very wide gap (220px), slow speed
- Player must have a successful first run of 10+ seconds
- Positive first experience = higher day-1 retention

### 22.4 Community Seeding

Phase 1 (launch):
- 5 gaming TikTok/YouTube shorts showing gameplay
- Campus gaming groups on social media
- Discord server for feedback and community

### 22.5 App Store Optimization (ASO)

- Title: "Sky Pulse — Flap & Dodge"
- Keywords: flappy bird, arcade game, tap game, endless runner, bird game
- Screenshots: show exciting gameplay moments, leaderboard, skins
- Localize store listing for: English, Hindi, Nepali (minimum)

---

## 23. Development Phases

### Phase 1 — Core MVP (Weeks 1–4)

**Goal:** Playable game with core loop + production infrastructure

- [x] Project setup (React Native CLI + TypeScript)
- [ ] CI/CD pipeline (GitHub Actions + Fastlane) — **Day 1, before any code**
- [ ] Firebase project setup (Analytics, Crashlytics, Remote Config) — **Day 1**
- [ ] All gameplay constants in Remote Config (gravity, speed, gap size) — **Day 1**
- [ ] Privacy manifest (iOS PrivacyInfo.xcprivacy) + Google Play Data Safety form skeleton
- [ ] Game engine integration (react-native-game-engine)
- [ ] Basic physics (gravity + flap)
- [ ] Static pipe obstacles
- [ ] Collision detection
- [ ] Score system
- [ ] Game over + retry flow
- [ ] Basic sound effects (flap, crash)
- [ ] Background music
- [ ] Basic parallax background (3-layer)
- [ ] Time-of-day atmosphere cycle (dawn/day/dusk/night)
- [ ] Local high score (AsyncStorage)
- [ ] Ghost run system (record + replay personal best)
- [ ] FTUE flow (kinesthetic tutorial, guaranteed first success, 5-game ad grace period)
- [ ] FTUE analytics events instrumented
- [ ] Main menu screen
- [ ] Game over screen
- [ ] Share card (react-native-view-shot) on game over screen
- [ ] Daily challenge — seed system (Cloud Function) — **do NOT defer to Phase 3**
- [ ] React Navigation deep linking config

**Exit Criteria:** Playable by external testers, fun, stable, share card functional, CI/CD shipping to TestFlight/Play Internal

---

### Phase 2 — Polish & Features (Weeks 5–8)

**Goal:** Full-featured game with polish, LiveOps foundation, and retention loops

- [ ] All obstacle types (moving, rotating, lasers, gravity zones)
- [ ] Coin system + coin animations
- [ ] Particle system (death, collect, milestone)
- [ ] Screen shake
- [ ] Slow-motion on death
- [ ] Skin system (7 skins including Golden + Rainbow)
- [ ] Shop screen (with Season Pass tab)
- [ ] Ability system (all 5 abilities)
- [ ] Full audio system (all SFX + ambient)
- [ ] Settings screen (with Reduce Animations + Color Vision Mode)
- [ ] Haptic feedback
- [ ] Achievement system (20 achievements)
- [ ] Accessibility labels (all interactive elements)
- [ ] Death clip / 5-second replay system
- [ ] Referral system (Firebase Dynamic Links)
- [ ] Player Profile screen
- [ ] Weekly rotating free skin
- [ ] Starter Pack offer (triggered after 4–8h playtime)
- [ ] Zen Mode IAP
- [ ] ATT pre-prompt flow (iOS)
- [ ] GDPR/UMP consent flow
- [ ] Neutral age gate
- [ ] Root/jailbreak detection (freeRASP)
- [ ] Localization infrastructure (i18next + Hindi + Indonesian + Portuguese)

**Exit Criteria:** Friends and family beta; D1 retention > 30%; > 5 minute average session; > 40% FTUE first_retry rate

---

### Phase 3 — Backend & Monetization (Weeks 9–12)

**Goal:** Revenue, retention, social + first LiveOps event

- [ ] Firebase Auth (anonymous + Google sign-in)
- [ ] Firestore data model (users, leaderboard, daily challenge)
- [ ] Leaderboard (global + friends tabs)
- [ ] Friends leaderboard (default view — never show global first)
- [ ] Score sharing (share card) — if not done in Phase 1
- [ ] Push notifications (FCM + behavioral timing)
- [ ] Ad integration (rewarded + interstitial + mediation layer: Meta + Unity)
- [ ] Remove Ads IAP
- [ ] Gem packs IAP (all 3 tiers)
- [ ] Rage recovery (ad continue + gem continue)
- [ ] Receipt validation (Cloud Function — server-side)
- [ ] Play Integrity API (Android — score submission)
- [ ] SSL pinning (Cloud Functions endpoint)
- [ ] MMP integration (Tenjin) for UA attribution
- [ ] First seasonal LiveOps event (content only — no new code if Remote Config is set up)
- [ ] Battle Pass / Season Pass backend (Firestore progress tracking)
- [ ] Challenge links (Firebase Dynamic Links + deep link handling)
- [ ] "Ghost of Friend" run (download friend's best-run data from Firestore)
- [ ] COPPA age gate enforcement

**Exit Criteria:** Revenue generating; D7 retention > 15%; leaderboard working; at least 1 LiveOps event shipped; analytics showing all FTUE funnel events

---

### Phase 4 — Launch & Growth (Weeks 13–16)

**Goal:** App store launch + initial user growth + first paid UA test

- [ ] App store assets (screenshots, icons, descriptions) — localized for EN/HI/ID/PT-BR
- [ ] Custom Product Pages (iOS) — at least 2 audience variants
- [ ] In-App Events setup (iOS App Store Connect) — for daily challenge
- [ ] Google Play Store listing experiments (icon + screenshot A/B test)
- [ ] TestFlight / Google Play Internal Test
- [ ] Beta testing (50 users minimum across 7 target devices)
- [ ] Bug fixes from beta
- [ ] Performance audit on all 7 target devices (crash-free must be 99.95%+)
- [ ] Android Vitals audit (wake lock compliance — March 2026 deadline)
- [ ] Privacy manifest audit (`find ios/Pods -name 'PrivacyInfo.xcprivacy'`)
- [ ] Google Play Data Safety form — complete all fields
- [ ] App Store submission + review
- [ ] Google Play submission + review
- [ ] Social media content creation (5 TikTok/YouTube Shorts — gameplay clips, fail clips)
- [ ] Community seeding (Discord server live before launch)
- [ ] First paid UA test: $200–$500 on Google UAC Android, measure D7 ROAS
- [ ] Monitor day-1 retention, crash rate, D7 ROAS daily for first 2 weeks
- [ ] Week 1 post-launch update already in TestFlight review before launch day

---

## 24. Definition of Done Checklist

Before any feature is considered "done":

### Code Quality
- [ ] TypeScript types defined (no `any`)
- [ ] Component/function tested
- [ ] No console.log statements
- [ ] ESLint passes with no warnings
- [ ] Reviewed by at least one other person (if team)

### Functionality
- [ ] Feature works on iOS and Android
- [ ] Feature works in offline mode (or shows appropriate error)
- [ ] Feature works on low-end device
- [ ] Edge cases handled

### UX
- [ ] Animation smooth (60 FPS maintained)
- [ ] Touch targets adequate (44pt+)
- [ ] Error states have user-friendly messages
- [ ] Loading states shown for async operations

### Analytics
- [ ] Relevant analytics events logged
- [ ] Events verified in Firebase DebugView

### Accessibility
- [ ] `accessibilityLabel` on all interactive elements
- [ ] Works with VoiceOver / TalkBack
- [ ] Color contrast passes WCAG AA

---

## Appendix A — Package.json Dependencies

```json
{
  "dependencies": {
    "react": "18.x",
    "react-native": "0.73.x",
    "@react-navigation/native": "^6.0.0",
    "@react-navigation/stack": "^6.0.0",
    "@react-native-async-storage/async-storage": "^1.21.0",
    "@react-native-community/netinfo": "^11.0.0",
    "@react-native-firebase/app": "^20.0.0",
    "@react-native-firebase/analytics": "^20.0.0",
    "@react-native-firebase/auth": "^20.0.0",
    "@react-native-firebase/crashlytics": "^20.0.0",
    "@react-native-firebase/firestore": "^20.0.0",
    "@react-native-firebase/messaging": "^20.0.0",
    "@react-native-firebase/perf": "^20.0.0",
    "@react-native-firebase/remote-config": "^20.0.0",
    "react-native-game-engine": "^1.2.0",
    "matter-js": "^0.19.0",
    "react-native-reanimated": "^3.6.0",
    "react-native-gesture-handler": "^2.15.0",
    "react-native-safe-area-context": "^4.8.0",
    "react-native-screens": "^3.29.0",
    "react-native-sound": "^0.11.0",
    "react-native-haptic-feedback": "^2.2.0",
    "react-native-device-info": "^11.1.0",
    "react-native-permissions": "^4.1.0",
    "react-native-fast-image": "^8.6.3",
    "react-native-sqlite-storage": "^6.0.1",
    "react-native-keychain": "^8.2.0",
    "react-native-share": "^10.0.2",
    "react-native-view-shot": "^3.8.0",
    "react-native-iap": "^12.9.0",
    "react-native-google-mobile-ads": "^13.0.0",
    "zustand": "^4.5.0",

    // Localization
    "i18next": "^23.0.0",
    "react-i18next": "^14.0.0",
    "react-native-localize": "^3.0.0",

    // Security
    "@talsec/app-talsec-react-native": "^2.0.0",
    "jail-monkey": "^2.7.0",
    "react-native-ssl-public-key-pinning": "^1.0.0",

    // Analytics / MMP
    "react-native-tenjin": "^1.0.0",

    // Viral / Social
    "@react-native-firebase/dynamic-links": "^20.0.0",

    // Rate / Review prompts
    "react-native-rate": "^1.3.0",

    // Consent / Privacy
    "react-native-permissions": "^4.1.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/react": "^18.2.0",
    "@types/react-native": "^0.73.0",
    "@types/matter-js": "^0.19.0",
    "jest": "^29.0.0",
    "@testing-library/react-native": "^12.4.0",
    "detox": "^20.0.0",
    "eslint": "^8.0.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "prettier": "^3.0.0",
    "fastlane": "latest"
  }
}
```

---

## Appendix B — Environment Variables

```bash
# .env.production
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
ADMOB_APP_ID_IOS=
ADMOB_APP_ID_ANDROID=
ADMOB_REWARDED_ID_IOS=
ADMOB_REWARDED_ID_ANDROID=
ADMOB_INTERSTITIAL_ID_IOS=
ADMOB_INTERSTITIAL_ID_ANDROID=
SENTRY_DSN=

# MMP
TENJIN_SDK_KEY=

# Dynamic Links
FIREBASE_DYNAMIC_LINKS_DOMAIN=

# Deep linking host
DEEP_LINK_HOST=play.skypulse.com

# SSL Pinning (public key hashes — NOT secrets, but keep in env for rotation flexibility)
SSL_PIN_PRIMARY=
SSL_PIN_BACKUP=

# freeRASP
TALSEC_WATCHER_MAIL=security@skypulse.com
```

## Appendix C — GitHub Secrets (CI/CD)

```
MATCH_PASSWORD                    Fastlane Match encryption password
MATCH_GIT_BASIC_AUTHORIZATION    Base64 of user:PAT for iOS signing repo
ASC_KEY_ID                        App Store Connect API key ID
ASC_ISSUER_ID                     App Store Connect API issuer ID
ASC_PRIVATE_KEY                   App Store Connect API private key (.p8 contents)
KEYSTORE_BASE64                   Android keystore base64 encoded
KEYSTORE_STORE_PASSWORD           Keystore store password
KEYSTORE_KEY_ALIAS                Keystore key alias
KEYSTORE_KEY_PASSWORD             Keystore key password
GOOGLE_PLAY_JSON_KEY              Service account JSON for Play Console API
FIREBASE_APP_ID_ANDROID           For Crashlytics/App Distribution
FIREBASE_APP_ID_IOS               For Crashlytics/App Distribution
SLACK_URL                         Optional — deployment notifications
```

---

---

## 25. LiveOps System

### 25.1 LiveOps Calendar (12-Month Plan)

Every month must have at least one content event. Events require no new code — only Remote Config asset swaps and obstacle parameter changes.

| Event | Month | Type | Exclusive Reward |
|---|---|---|---|
| Launch Event | Launch month | Themed run | "Pioneer" skin |
| Halloween Haunt | October | Visual re-skin (dark/bat/ghost) | "Ghost Rider" skin |
| Diwali Celebration | November | Gold/light palette, firework particles | "Festival Bird" skin |
| Winter Wonderland | December | Snow particles, gift-box pipes | "Santa Bird" skin |
| New Year Sprint | January | Confetti, countdown theme | 500 gems |
| Valentine's Flap | February | Pink/heart theme | "Love Bird" skin |
| Chinese New Year | January/Feb | Red/gold palette, dragon theme | "Lucky Dragon" skin |
| Spring Bloom | March–April | Green/flower theme | "Flower Bird" skin |
| Ramadan Soar | March–April | Crescent/star theme (market-appropriate) | "Moon Bird" skin |
| Summer Blaze | June–August | Beach/sun palette | "Surfer Bird" skin |
| Back to School | August | Notebook/pencil obstacles | "Scholar Bird" skin |

### 25.2 Season Pass (Battle Pass)

8-week seasons. Two tracks:

**Free Track** (all players):
- Week 1: 50 coins
- Week 2: Common skin color variant
- Week 3: 100 coins
- Week 4: SFX pack (3 new flap sounds)
- Week 5: 150 coins
- Week 6: Common skin
- Week 7: 200 coins + ability trial
- Week 8: 300 coins + season badge

**Premium Track** ($3.99 one-time per season):
- All free track rewards × 2
- Week 2: Rare season-exclusive skin
- Week 5: Epic season-exclusive skin
- Week 8: Legendary season skin + 100 gems + season frame (profile badge)

**Daily Quests (Season Pass progress driver):**
- "Fly through 30 obstacles" → 1 progress point
- "Collect 50 coins" → 1 progress point
- "Complete 3 games" → 1 progress point
- "Use an ability" → 1 progress point
- 3 new quests per day, max 3 redeemable. Missing a day means missed progress (FOMO driver)

**Firestore schema:**
```
/users/{userId}/season_pass/
  season_id: 'season_1'
  is_premium: boolean
  progress_points: number
  claimed_rewards: string[]
  daily_quests_completed: { [date]: number }
```

### 25.3 Weekly Rotating Free Skin

- One random common skin is free to claim each week
- Displayed prominently on Main Menu ("Free this week: Neon Bird — Claim!")
- Gate: Player must open the game and tap "Claim" (drives DAU)
- Additional gate (optional A/B test): "Play 1 game to claim" (drives sessions per DAU)
- Resets every Monday 00:00 UTC
- Firestore: `/weekly_reward/{week_number}/skin_id`

### 25.4 Limited-Time Offers (LTO)

- Maximum 2 per month
- Always time-limited (24–48 hours)
- Show countdown timer in shop
- Formats:
  - Flash sale: "50% off Gem Pack — 24 hours only"
  - Bundle: "3 Rare Skins + 1,000 Gems for $2.99 (Regular $7.99)"
  - "Don't break the streak" offer: triggered when player's daily challenge streak is about to reset — "Keep your 6-day streak! Continue for 1 Gem (normally 50 gems)"
- Push notification + in-game banner on LTO start

### 25.5 LiveOps Technical Implementation

All LiveOps content swaps via Remote Config:
```typescript
// Remote Config keys for LiveOps
{
  "event_active": true,
  "event_name": "halloween_haunt",
  "event_background_asset": "bg_halloween",
  "event_obstacle_asset": "pipe_tombstone",
  "event_music_track": "game_bg_halloween",
  "event_particle_color": "#FF6600",
  "event_start_date": "2026-10-25T00:00:00Z",
  "event_end_date": "2026-11-01T23:59:59Z",
  "event_exclusive_skin_id": "ghost_rider",
  "weekly_free_skin_id": "neon_bird"
}
```

No app update required to run an event. Asset bundles for events are shipped with the app (or downloaded via OTA asset update). Determine asset strategy based on bundle size constraint (< 60 MB total).

---

## 26. Security Hardening

### 26.1 Runtime Application Self-Protection (RASP)

Use **freeRASP** (`@talsec/app-talsec-react-native`) for comprehensive threat detection:

```typescript
// services/SecurityService.ts
import { startTalsecReactNative, setThreatListeners } from '@talsec/app-talsec-react-native';
import crashlytics from '@react-native-firebase/crashlytics';

const talsecConfig = {
  androidConfig: {
    packageName: 'com.skypulse',
    certificateHashes: ['YOUR_SHA256_CERT_HASH'],
    watcherMail: 'security@skypulse.com',
    isProd: true,
  },
  iosConfig: {
    appBundleIds: 'com.skypulse',
    watcherMail: 'security@skypulse.com',
    isProd: true,
  },
  watcherMail: 'security@skypulse.com',
  isProd: true,
};

export const initSecurity = async () => {
  setThreatListeners({
    onRootDetected: () => {
      crashlytics().setAttributes({ threat: 'root_detected' });
      // Soft-block: disable leaderboard score submission only
      // Do NOT hard-block — too many false positives on legitimate rooted devices
    },
    onEmulatorDetected: () => {
      crashlytics().setAttributes({ threat: 'emulator_detected' });
      // Disable rewarded ads and leaderboard in emulator (fraud prevention)
    },
    onTamperDetected: () => {
      crashlytics().setAttributes({ threat: 'tamper_detected' });
    },
    onHookDetected: () => {
      crashlytics().setAttributes({ threat: 'hook_detected' }); // Frida/Xposed
    },
    onUntrustedInstallationSourceDetected: () => {
      crashlytics().setAttributes({ threat: 'sideloaded' });
    },
  });

  await startTalsecReactNative(talsecConfig);
};
```

### 26.2 SSL Certificate Pinning

Pin the Cloud Functions endpoint using public key pinning:

```typescript
// config/security.ts
import { initializeSslPinning } from 'react-native-ssl-public-key-pinning';

export const initSSLPinning = async () => {
  await initializeSslPinning({
    'us-central1-sky-pulse-production.cloudfunctions.net': {
      includeSubdomains: true,
      publicKeyHashes: [
        process.env.SSL_PIN_PRIMARY,  // Primary key
        process.env.SSL_PIN_BACKUP,   // Backup key (ALWAYS have a backup)
      ],
    },
  });
};

// CRITICAL: Pin ONLY the Cloud Functions endpoint.
// Do NOT pin Firebase SDK traffic — it manages its own certs.
// Certificate rotation plan: update backup pin 90 days before primary expiration.
```

### 26.3 Google Play Integrity API (Android)

Required for leaderboard score submission. SafetyNet is deprecated:

```typescript
// Integrate react-native-play-integrity
// On every submitScore call, attach an integrity token:

const getIntegrityToken = async (): Promise<string> => {
  const nonce = crypto.randomUUID(); // Unique per request
  const token = await PlayIntegrity.requestIntegrityToken(nonce);
  return token;
};

// Cloud Function verifies the token before writing leaderboard score
```

### 26.4 Score Validation (Cloud Function)

```typescript
// Existing in REQUIREMENTS.md Section 14.4 — enhanced:
const MAX_SCORE_PER_MINUTE = 120;

const validateScore = (score: number, durationSeconds: number, gameStartTimestamp: number): boolean => {
  // 1. Time ratio check
  const scorePerMinute = (score / durationSeconds) * 60;
  if (scorePerMinute > MAX_SCORE_PER_MINUTE) return false;

  // 2. Server-side time validation (gameStartTimestamp set by server at game start)
  const serverElapsed = (Date.now() - gameStartTimestamp) / 1000;
  if (Math.abs(serverElapsed - durationSeconds) > 5) return false; // >5s discrepancy = suspicious

  // 3. Rate limiting (1 submission per 30 seconds per user)
  // Enforced via Firestore transaction

  return true;
};
```

### 26.5 Code Obfuscation

**Android (R8/ProGuard)** — `android/app/proguard-rules.pro`:
```proguard
# Keep React Native bridge intact
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }

# Keep Firebase
-keep class com.google.firebase.** { *; }

# Keep game physics constants (obfuscation of business logic classes)
-obfuscationdictionary obfuscation-dictionary.txt
```

**iOS**: Enable "Optimization Level" to Fastest in Release build settings. Consider iXGuard for production if budget allows post-launch.

---

## 27. Privacy & Compliance

### 27.1 iOS Privacy Manifest (PrivacyInfo.xcprivacy)

**Mandatory since May 2024. App Store rejects submissions without this file.**

Create at `ios/SkyPulse/PrivacyInfo.xcprivacy`. Declare:
- `NSPrivacyAccessedAPICategoryUserDefaults` (AsyncStorage) — reason: `CA92.1`
- `NSPrivacyAccessedAPICategoryFileTimestamp` (SQLite) — reason: `3B52.1`, `0A2A.1`
- `NSPrivacyAccessedAPICategoryDiskSpace` (react-native-device-info) — reason: `7D9E.1`
- `NSPrivacyAccessedAPICategorySystemBootTime` (Firebase Analytics) — reason: `35F9.1`
- Data types collected: UserID, CrashData, ProductInteraction, AdvertisingData (if ATT granted), PurchaseHistory
- `NSPrivacyTracking: true` (if using IDFA post-ATT)

**Audit third-party SDK manifests after every pod install:**
```bash
find ios/Pods -name 'PrivacyInfo.xcprivacy' | sort
```
Any SDK without a manifest requires a manual manifest file created in the project.

### 27.2 App Tracking Transparency (iOS)

```typescript
// hooks/useATT.ts
import { Platform } from 'react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import analytics from '@react-native-firebase/analytics';

export const requestATT = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') return true;

  // Step 1: Show in-app "soft ask" dialog with value proposition
  // "Sky Pulse uses this to show relevant ads and keep the game free."
  // User taps "Continue" → proceed to Step 2

  // Step 2: Trigger iOS system dialog
  const result = await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
  const granted = result === RESULTS.GRANTED;
  await analytics().setConsent({ ad_personalization: granted, ad_user_data: granted });
  return granted;
};

// Trigger after player's 3rd game over — NOT on first launch
// Firebase Analytics and ad SDKs must initialize BEFORE this call,
// but ad requests must be gated AFTER this resolves
```

### 27.3 GDPR / UMP Consent (Global)

Use Google User Messaging Platform (UMP) SDK (free, bundled with react-native-google-mobile-ads):

```typescript
// services/ConsentService.ts
import { AdsConsent, AdsConsentStatus } from 'react-native-google-mobile-ads';

export const initConsent = async (): Promise<void> => {
  const consentInfo = await AdsConsent.requestInfoUpdate({
    debugSettings: __DEV__ ? {
      testDeviceIdentifiers: ['YOUR_TEST_DEVICE_ID'],
      debugGeography: AdsConsentDebugGeography.EEA,
    } : undefined,
  });

  if (consentInfo.isConsentFormAvailable &&
      consentInfo.status === AdsConsentStatus.REQUIRED) {
    await AdsConsent.showForm();
  }
};
// Must be called before any ad requests
// Handles TCF 2.2 consent string generation for EU/EEA users
```

### 27.4 COPPA / Neutral Age Gate

Displayed on first launch before any data collection:

```typescript
// screens/AgeGateScreen.tsx
// Do NOT show "Are you 13 or older?" (obvious bypass)
// INSTEAD: ask for birth year with a picker

// If calculated age < 13:
//   - Set flag: isChild = true
//   - Disable behavioral ad tracking
//   - Serve contextual ads only (AdMob has built-in child-directed mode)
//   - Disable leaderboard / social features
//   - Disable push notifications
//   - Disable analytics that track PII
//
// Store result in Keychain (not AsyncStorage — not clearable by user)
```

**AdMob child-directed setting:**
```typescript
import MobileAds from 'react-native-google-mobile-ads';
MobileAds().setRequestConfiguration({
  tagForChildDirectedTreatment: isChild ? true : false,
  tagForUnderAgeOfConsent: isChild ? true : false,
});
```

### 27.5 "Delete My Data" (GDPR Article 17)

In Settings screen → Privacy → "Delete My Account and Data":
1. Delete Firestore user document and all subcollections
2. Delete Firebase Auth account
3. Clear AsyncStorage
4. Clear SQLite database
5. Clear Keychain entries
6. Sign out and return to splash screen

Cloud Function: `deleteUserData(userId)` — handles Firestore deletion (client cannot delete its own data in bulk safely).

### 27.6 Privacy Policy

Must be hosted at a live URL before app store submission.
Minimum content required for both stores:
- What data is collected (UserID, device ID, analytics, crash data)
- Why it is collected (app functionality, analytics, advertising)
- Who it is shared with (Firebase/Google, AdMob demand partners, Tenjin MMP)
- How users can request deletion
- Children's privacy (COPPA) statement
- Contact email for privacy requests

---

## 28. CI/CD Pipeline

### 28.1 Repository Structure

```
/.github/
  workflows/
    ci.yml               # PR checks: lint, type-check, unit tests
    deploy-ios.yml       # Auto-deploy to TestFlight on push to main
    deploy-android.yml   # Auto-deploy to Play Internal on push to main
/fastlane/
  Appfile
  Fastfile
  Matchfile
  Pluginfile
```

### 28.2 GitHub Actions — CI (PR checks)

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test -- --coverage --ci
      - uses: codecov/codecov-action@v4
```

### 28.3 Fastfile (iOS + Android)

```ruby
# fastlane/Fastfile
platform :ios do
  lane :beta do
    setup_ci if ENV['CI']
    match(type: "appstore", readonly: is_ci)
    increment_build_number(build_number: ENV['GITHUB_RUN_NUMBER'],
                           xcodeproj: "ios/SkyPulse.xcodeproj")
    build_app(workspace: "ios/SkyPulse.xcworkspace", scheme: "SkyPulse")
    upload_to_testflight(skip_waiting_for_build_processing: true)
  end
end

platform :android do
  lane :internal do
    gradle(task: "bundle", build_type: "Release", project_dir: "android/",
           properties: {
             "android.injected.signing.store.file" => ENV['KEYSTORE_PATH'],
             "android.injected.signing.store.password" => ENV['KEYSTORE_STORE_PASSWORD'],
             "android.injected.signing.key.alias" => ENV['KEYSTORE_KEY_ALIAS'],
             "android.injected.signing.key.password" => ENV['KEYSTORE_KEY_PASSWORD'],
           })
    upload_to_play_store(track: "internal",
                         aab: "android/app/build/outputs/bundle/release/app-release.aab")
  end
end
```

### 28.4 Code Signing

**iOS — Fastlane Match:**
```bash
fastlane match init     # Use GitHub repo as certificate storage
fastlane match appstore --app_identifier com.skypulse
```
Use App Store Connect API key (not Apple ID + password) — no 2FA issues in CI.

**Android — Keystore:**
```bash
# Generate ONCE — losing this key means you cannot update your app on Play Store
keytool -genkey -v -keystore skypulse-release.jks \
  -alias skypulse -keyalg RSA -keysize 4096 -validity 10000
# Store in GitHub Secrets as base64: base64 -i skypulse-release.jks
# BACK UP the keystore to at least 2 offline locations immediately
```

### 28.5 Android Vitals — Wake Lock Compliance

New Google policy (enforcement: March 1, 2026): apps with > 5% partial wake lock sessions are removed from recommendations.

```typescript
// game/engine/GameLoop.ts
import { AppState } from 'react-native';

// NEVER hold a partial wake lock when app is in background
AppState.addEventListener('change', (state) => {
  if (state !== 'active') {
    // Release all wake locks
    // Stop game engine
    // Pause audio
  }
});

// Use WakeLock ONLY during active gameplay, release on ANY app state change
```

---

## 29. Localization

### 29.1 Language Rollout Plan

| Phase | Languages | Market Coverage |
|---|---|---|
| Launch | English | Global baseline |
| Phase 2 | Hindi, Indonesian, Portuguese (BR) | India + Indonesia + Brazil |
| Post-launch | Tamil, Vietnamese, Thai | Southeast Asia depth |
| Year 2 | Urdu, Bengali | Pakistan + Bangladesh |

### 29.2 Implementation

```bash
npm install i18next react-i18next react-native-localize
```

```typescript
// src/localization/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import en from './locales/en.json';
import hi from './locales/hi.json';
import id from './locales/id.json';
import ptBR from './locales/pt-BR.json';

i18n.use(initReactI18next).init({
  fallbackLng: 'en',
  lng: RNLocalize.getLocales()[0]?.languageTag ?? 'en',
  resources: { en: { translation: en }, hi: { translation: hi },
               id: { translation: id }, 'pt-BR': { translation: ptBR } },
  interpolation: { escapeValue: false },
});
export default i18n;
```

### 29.3 Layout Rules

- Indonesian strings are 30–40% longer than English — **never hardcode text container widths**
- Always use `flexWrap` and `adjustsFontSizeToFit` on dynamic labels
- Use `Intl.NumberFormat(locale)` for scores — some locales use different thousands separators
- Hindi/Devanagari: renders via system font — no custom font needed
- Test ALL locales on a physical device before release

### 29.4 Cultural Sensitivity

**Indonesia (87% Muslim):** No pig imagery, no alcohol references, no gambling-coded language in store listing copy.
**India:** Avoid bird death imagery in marketing visuals (cultural sensitivity in some regions). Use "sky pilot" in Hindi marketing copy.

### 29.5 App Store Localization

Localize for each supported language:
1. App name + subtitle
2. Short + long description (native copywriter, not machine translation)
3. Keywords — entirely different per language (not translated from English)
4. Screenshots with localized text overlays
5. Preview video captions

---

## 30. A/B Testing Infrastructure

### 30.1 Remote Config Default Values

ALL gameplay constants must be Remote Config parameters from Day 1:

```typescript
// config/remoteConfig.ts
const REMOTE_DEFAULTS = {
  // Gameplay
  gravity_strength: 0.65,
  flap_impulse: -12.5,
  obstacle_speed_base: 3.5,
  obstacle_speed_max: 7.0,
  gap_size_base: 220,
  coin_spawn_probability: 0.3,

  // Monetization
  interstitial_cooldown_games: 3,
  rewarded_ad_continue_enabled: true,
  remove_ads_price_variant: 'usd_299',

  // FTUE
  ftue_ad_grace_games: 5,
  tutorial_gap_multiplier: 1.8,
  onboarding_flow: 'kinesthetic_v1',

  // LiveOps
  event_active: false,
  event_name: '',
  weekly_free_skin_id: 'classic_bird',

  // Features
  ghost_run_enabled: true,
  zen_mode_enabled: true,
  daily_challenge_enabled: true,
  leaderboard_enabled: true,
  referral_enabled: true,
};
```

### 30.2 A/B Test Queue (Priority Order)

Run one test at a time. Minimum 14-day run. Minimum 1,000 users per variant.

| # | Test | Variants | Primary Metric |
|---|---|---|---|
| 1 | Interstitial frequency | 2 games / 3 games / 4 games | D7 retention |
| 2 | Remove Ads price | $1.99 / $2.99 / $4.99 | IAP revenue per user |
| 3 | FTUE flow | Kinesthetic / text instructions | `first_retry` rate |
| 4 | Continue mechanic | Rewarded ad / 50 coins / 1 gem | Revenue + session length |
| 5 | Game-over screen layout | Retry prominent / Shop prominent | ARPU |
| 6 | Starter pack timing | 4h / 8h / 12h gameplay | Starter pack conversion |
| 7 | Daily challenge early | Phase 1 / Phase 2 launch | D30 retention |

### 30.3 Experiment Tracking Pattern

```typescript
// hooks/useExperiment.ts
export const useExperiment = (key: string, defaultValue: string) => {
  const value = remoteConfig().getString(key) || defaultValue;

  useEffect(() => {
    // Required for Firebase A/B Testing attribution
    analytics().logEvent('experiment_exposure', {
      experiment_key: key,
      variant: value,
    });
  }, []);

  return value;
};
```

### 30.4 Statistical Significance Rules

- 95% Bayesian confidence before declaring winner
- Guard metric: if D7 retention drops > 5% in any variant, stop test immediately
- Never run conflicting tests simultaneously (e.g., do not test ad frequency AND onboarding at same time — they affect each other)

---

## 31. User Acquisition & Viral Growth

### 31.1 UA Channel Strategy

Do not spend on paid UA before MMP (Tenjin) is live and producing D7 ROAS data.

**First $500 Budget (post-launch, Phase 4):**
- 100% on Google UAC Android
- Reason: lowest CPI ($0.80–$1.50) and fastest data feedback loop
- Target country: India (highest volume, lowest CPI, validates monetization)
- Creative: 15-second gameplay clip with "near miss" death moment

**Scale-up (post D7 ROAS validation):**
- Add Meta Ads (Facebook/Instagram) for iOS
- Add TikTok Ads (playable ad format) — highest IPM for arcade games
- Add Apple Search Ads Basic for branded keyword (`flappy bird`, `sky game`)

**Organic-First Strategy:**
- Build TikTok and Instagram Reels presence from Day 1 with gameplay clips
- Post "fail clips" (near misses + funny deaths) — 2–3x higher organic reach than polished trailers
- Feature real player score cards with permission (UGC amplification)
- Discord server: launch 2 weeks before game launch to build waitlist

### 31.2 Creative Performance Targets

| Format | Platform | Target IPM | Target CPI |
|---|---|---|---|
| 15s gameplay video | TikTok Ads | > 15 | < $1.00 |
| Playable ad | Meta | > 10 | < $2.00 |
| Standard video | Google UAC | > 8 | < $1.50 |
| Static banner | Google UAC | < 2 | N/A — avoid |

### 31.3 ASO (App Store Optimization)

**App Name:**
- iOS: `Sky Pulse: Flappy Bird Arcade` (30 chars)
- Android: `Sky Pulse - Flappy Bird Arcade Runner` (50 chars)

**iOS Keywords (100 chars):**
```
flappy,bird,tap,arcade,runner,fly,dodge,pipes,pixel,retro,casual,endless,challenge,coins,skins
```

**Screenshot Strategy:**
1. Bird mid-flight, obstacle visible, score prominent (action moment)
2. "New Record!" overlay — new personal best
3. Shop / skins (shows content depth)
4. Leaderboard (social proof)
5. Daily challenge + season pass (retention features)

**In-App Events (iOS):** Create events for each daily challenge, each seasonal event. These appear in App Store search and the Today tab — free UA.

**Custom Product Pages (iOS):** Build 2 variants:
- Page A: Targets "flappy bird fans" — gameplay-first screenshots
- Page B: Targets "competitive gamers" — leaderboard/challenge-first screenshots

**Rating Prompt Timing (react-native-rate):**
Trigger after: first personal best beaten, first daily challenge completed, or first IAP. NEVER after a death or negative event.

### 31.4 Player Profile & Social Identity

```typescript
// screens/PlayerProfileScreen.tsx
interface PlayerProfile {
  username: string;
  equippedSkin: string;
  totalGamesPlayed: number;
  totalCoinsCollected: number;
  personalBest: number;
  currentStreak: number;         // Consecutive daily challenges
  achievements: Achievement[];
  seasonPassTier: 'free' | 'premium';
  referralCode: string;          // Shareable code for referral system
}
```

Profile screen includes:
- Lifetime stats card (shareable via view-shot)
- "Challenge a Friend" button → generates challenge deep link
- "Refer a Friend" button → shares referral code with 200-gem reward disclosure

---

## 32. KPIs & Analytics Dashboard

### 32.1 Retention Targets

| Metric | Minimum (Viable) | Good | Excellent (Top 25%) |
|---|---|---|---|
| D1 Retention | 25% | 33% | 40%+ |
| D7 Retention | 8% | 15% | 20%+ |
| D30 Retention | 3% | 6% | 10%+ |
| Session Length | 3 min | 5 min | 7+ min |
| Sessions/DAU | 2 | 4 | 6+ |
| DAU/MAU (stickiness) | 15% | 22% | 30%+ |

### 32.2 Monetization Targets

| Metric | Target |
|---|---|
| ARPDAU | $0.12–$0.20 |
| ARPU (D30) | $0.50–$1.50 |
| ARPPU | $5–$15 |
| Payer Conversion Rate | 1.5–3% |
| IAP : Ad Revenue Split | 30:70 early → 50:50 at scale |
| Rewarded Ad View Rate | > 35% of sessions |
| D7 ROAS | > 30% |
| D30 ROAS | > 80% |

### 32.3 Stability Targets

| Metric | Minimum | Target |
|---|---|---|
| Crash-Free Sessions (iOS) | 99.5% | 99.95%+ |
| Crash-Free Sessions (Android) | 99.5% | 99.95%+ |
| ANR Rate (Android) | < 0.47% | < 0.1% |
| Wake Lock Sessions | 0% | 0% |
| Cold Launch (to first frame) | < 3s | < 2s |
| Physics Loop Time | < 4ms/frame | < 2ms/frame |

### 32.4 FTUE Funnel Targets

| Funnel Step | Minimum Retention | Flag if Below |
|---|---|---|
| first_flap | 95% | 90% |
| first_death | 90% | 80% |
| first_retry | 60% | 50% |
| first_coin_collected | 70% | 60% |
| shop_first_opened | 40% | 30% |
| session_five_minutes | 35% | 25% |
| ftue_completed (5th game) | 25% | 15% |

Any funnel step with drop-off above 15% is a problem requiring immediate A/B test via Remote Config.

### 32.5 LiveOps KPIs

| Metric | Target |
|---|---|
| Daily Challenge Completion Rate (% DAU) | > 40% |
| Weekly Skin Claim Rate (% DAU) | > 50% |
| Season Pass Conversion Rate | > 5% of engaged players |
| Event Participation Rate | > 60% of DAU |
| Ghost Run Beaten Rate (% returning players) | > 30% |

---

*Document maintained by the Sky Pulse development team.*
*Review and update this document at the start of each development phase.*
*Last market research update: 2026-02-17*

---

## 33. Implementation Status & Updated Requirements

> Added: 2026-02-17 — Reflects Phase 1 implementation decisions and additional requirements.

### 33.1 Phase 1 Deliverables (Implemented)

The following files and systems have been scaffolded as of 2026-02-17:

| Area | Files Created | Notes |
|---|---|---|
| Root Config | `package.json`, `tsconfig.json`, `babel.config.js`, `.eslintrc.js`, `.prettierrc`, `metro.config.js`, `app.json`, `index.js`, `App.tsx` | RN 0.73.6, TS 5.0.4 |
| Game Constants | `src/game/constants/GameConfig.ts`, `PhysicsConfig.ts` | All values Remote Config-backed |
| Game Entities | `PlayerEntity.ts`, `ObstacleEntity.ts`, `CoinEntity.ts` | matter-js body creation |
| Game Engine | `PhysicsSystem.ts`, `CollisionSystem.ts`, `InputSystem.ts`, `RenderSystem.ts`, `GameLoop.ts` | Custom gravity, ghost frame recording |
| Game Systems | `DifficultySystem.ts`, `ScoreSystem.ts`, `SpawnSystem.ts` | Dynamic difficulty per table in §4.5 |
| Store (Zustand) | `gameSlice.ts`, `playerSlice.ts`, `settingsSlice.ts`, `progressSlice.ts` | Includes GhostRunData, DeathClipBuffer |
| Config | `src/config/firebase.ts`, `remoteConfig.ts`, `ads.ts` | All Remote Config defaults set from GameConfig |
| Navigation | `AppNavigator.tsx`, `types.ts` | 10 screens registered |
| Services | `AudioService.ts`, `AnalyticsService.ts`, `AdService.ts`, `LeaderboardService.ts`, `StorageService.ts`, `NotificationService.ts`, `IAPService.ts`, `SecurityService.ts` | FTUE grace period implemented in AdService |
| Hooks | `useGameState.ts`, `useHaptics.ts`, `useAppState.ts`, `useNetwork.ts`, `useAudio.ts` | |
| Utils | `screenDimensions.ts`, `math.ts`, `deviceInfo.ts`, `animations.ts` | |
| Screens (10) | All 10 screens per §12 | Age gate on Splash; GDPR delete in Settings |
| UI Components | `Button.tsx`, `Modal.tsx`, `ScoreCounter.tsx`, `ProgressBar.tsx` | Reanimated v3 |
| Game Components | `Bird.tsx`, `Obstacle.tsx`, `Coin.tsx`, `Background.tsx`, `HUD.tsx`, `ParticleSystem.tsx` | Time-of-day theming in Background |
| CI/CD | `.github/workflows/ci.yml`, `deploy-android.yml`, `deploy-ios.yml` | GitHub Actions |
| Fastlane | `fastlane/Fastfile`, `Appfile`, `Pluginfile`, `Gemfile` | Firebase App Distribution for internal track |
| Firebase Functions | `functions/src/index.ts` | `submitScore`, `verifyPurchase`, `seedDailyChallenge`, `deleteUserData`, `generateReferralCode` |
| Firebase Config | `firebase.json`, `firestore.rules`, `firestore.indexes.json` | Write-protected leaderboard |
| iOS Privacy | `ios/SkyPulse/PrivacyInfo.xcprivacy` | Required pre-TestFlight (May 2024 mandate) |
| Tests | `__tests__/unit/ScoreSystem.test.ts`, `DifficultySystem.test.ts`, `GameStore.test.ts` | Jest unit tests |

### 33.2 What Remains for Phase 1 Completion

Before Phase 1 is "done" (per §23), these items still need to be completed by the developer:

1. **React Native native project init**: Run `npx react-native@0.73 init SkyPulse` to generate `android/` and `ios/` native folders. The source code scaffolded here layers on top.
2. **Native dependency linking**: Follow each library's native setup guide (Firebase, AdMob, Reanimated, etc.).
3. **Firebase project creation**: Create Firebase projects for dev/staging/prod; download `google-services.json` and `GoogleService-Info.plist`.
4. **AdMob setup**: Create AdMob account, register app, replace all `REPLACE_WITH_*` placeholders in `src/config/ads.ts` and `.env.*` files.
5. **App Store Connect / Google Play Console**: Create the app entries, set bundle ID `com.skypulse`.
6. **Signing certificates**: iOS distribution cert + provisioning profile; Android release keystore.
7. **Remote Config console**: Set all keys in Firebase console matching defaults in `GameConfig.ts`.
8. **Seed initial daily challenge**: Deploy Cloud Functions, manually create today's challenge doc in Firestore.
9. **Asset creation**: Audio files (`flap.wav`, `crash.wav`, `coin.wav`, etc.), bird/obstacle sprites.
10. **GitHub Secrets**: Add all CI/CD secrets listed in workflow files.

### 33.3 Android Vitals Compliance — URGENT DEADLINE

**Deadline: March 1, 2026** — Android requires all apps to achieve:
- **Wake lock violations**: 0% of sessions — `android.permission.WAKE_LOCK` must not hold locks longer than required
- **ANR rate**: < 0.47% to remain on Google Play
- **Crash rate**: < 1.09% to remain on Google Play

Implementation requirements:
- All wake locks must be acquired with timeout (never indefinite)
- No heavy work on the main thread — game loop must use `requestAnimationFrame` / separate thread
- All disk I/O (AsyncStorage, SQLite) must be async/off-main-thread
- Test with Android Vitals dashboard before every production release

### 33.4 Play Integrity API (Phase 3)

In addition to freeRASP, integrate Google Play Integrity API for score submission:
- Call `IntegrityManager.requestIntegrityToken()` before `submitScore` Cloud Function call
- Pass token to Cloud Function for server-side verification
- Only accept scores with a valid integrity token in production
- iOS equivalent: App Attest API (Apple's device integrity check)

### 33.5 Death Clip — Technical Specification

The Death Clip feature (§4, new feature) requires:

```typescript
// Buffer maintained in progressSlice.deathClipBuffer
// Push every frame (60fps) → keep last 300 frames (5 seconds)
interface DeathFrame {
  birdX: number;
  birdY: number;
  birdAngle: number;
  obstaclePositions: Array<{id: string; x: number; y: number}>;
  timestamp: number;
}
```

Sharing flow:
1. On death: render 5-second replay using stored frames
2. Capture via `react-native-view-shot` (screen recording of replay)
3. Share video file via `react-native-share` with platform-specific targets:
   - TikTok: use TikTok SDK if available; fallback to generic share
   - Instagram Reels: use Instagram SDK; fallback to camera roll + share prompt
   - Generic: save to camera roll + native share sheet

### 33.6 Referral System — Deep Link Specification

Firebase Dynamic Links configuration:
- Domain: `skypulse.page.link`
- Referral link: `https://skypulse.page.link/ref?code=SKY123ABC`
- On click: app opens → read `?code` param → credit referrer 200 gems → credit new user 200 gems
- Track via Firestore: `/referral_codes/{code}` → userId lookup
- Both rewards granted only if new user plays their first complete game
- Anti-abuse: max 50 referrals credited per user per month

Challenge link:
- `https://skypulse.page.link/challenge?score=145&userId=abc123`
- Opens to GameOver screen showing the challenger's score as the target

### 33.7 Season Pass — Battle Pass Design

8-week season structure:

| Level | XP Required | Free Reward | Premium Reward |
|---|---|---|---|
| 1 | 0 | 50 coins | Exclusive skin |
| 5 | 400 | 100 coins | 5 gems |
| 10 | 1000 | 200 coins | Animated skin |
| 20 | 2500 | 500 coins | 20 gems |
| 30 | 4500 | 1000 coins | Legendary skin |
| 50 (max) | 9000 | 2000 coins | Hall of Fame badge |

XP sources:
- Each game played: +10 XP
- Each score point: +2 XP
- Daily challenge completion: +100 XP
- New personal best: +50 XP

Season Pass activation: purchase `com.skypulse.season_pass` ($3.99) → sets `season_pass.isPremium = true` in Firestore.

### 33.8 LiveOps Event Calendar (First 12 Months)

All events delivered via Remote Config — no app updates required:

| Month | Event | Mechanics |
|---|---|---|
| 1 | Launch Week | 2x coins, leaderboard prizes |
| 2 | Valentine's Day | Pink bird skin, heart coins |
| 3 | Spring Festival | Cherry blossom background |
| 4 | Earth Day | Nature theme, green coins |
| 5 | Summer Games | Olympic rings obstacles |
| 6 | Mid-Year Madness | Double XP week |
| 7 | Back to School | Homework obstacles (humour) |
| 8 | Halloween | Spooky background, ghost coins |
| 9 | Diwali | Festival lights background |
| 10 | Christmas | Snow, presents as collectibles |
| 11 | New Year | Fireworks particles |
| 12 | Anniversary | All past skins on sale |

Remote Config keys for each event:
- `seasonal_event_id` — event identifier
- `seasonal_event_active` — boolean toggle
- `seasonal_bg_theme` — background theme ID
- `seasonal_coin_skin` — coin visual override
- `seasonal_obstacle_skin` — obstacle visual override
- `seasonal_xp_multiplier` — XP multiplier for duration

### 33.9 Localization Specification

Target languages (i18next keys in `src/assets/locales/`):

| Language | Code | Priority |
|---|---|---|
| English | `en` | P0 (launch) |
| Hindi | `hi` | P0 (primary market) |
| Bengali | `bn` | P1 |
| Indonesian | `id` | P1 |
| Portuguese (BR) | `pt-BR` | P1 |
| Spanish (LATAM) | `es-419` | P2 |
| Arabic | `ar` | P2 (RTL support needed) |
| Turkish | `tr` | P2 |

RTL layout support (Arabic): use `I18nManager.forceRTL()` + test all screens in RTL mode before P2 release.

### 33.10 Accessibility Requirements

All screens must meet WCAG 2.1 AA:
- Minimum touch target: 44×44pt (iOS) / 48×48dp (Android)
- All interactive elements must have `accessibilityLabel`
- Color contrast ratio ≥ 4.5:1 for text on backgrounds
- Dynamic Type support (iOS) — test with extra-large text size
- Reduce Motion mode (iOS): disable parallax animations, reduce particle effects
- Screen reader support: all game UI elements labeled (score, lives, coin count)
- Haptics supplemented by visual indicators (never sole feedback channel)

### 33.11 Security Hardening Checklist

Before production release, verify:
- [ ] SSL certificate pinning active for all Firebase API calls
- [ ] freeRASP initialized and threat callbacks wired
- [ ] Play Integrity API integrated in score submission
- [ ] All hardcoded API keys removed from source
- [ ] `.env.*` files in `.gitignore` and never committed
- [ ] `google-services.json` and `GoogleService-Info.plist` in `.gitignore`
- [ ] Keychain (not AsyncStorage) used for auth tokens
- [ ] Firestore rules: clients cannot write to `/leaderboard` or `/users/{uid}/purchases`
- [ ] App binary obfuscation: ProGuard (Android) + Bitcode (iOS)
- [ ] Debug logs stripped in release builds (`__DEV__` guards)
- [ ] Network requests over HTTPS only (ATS enforced on iOS)

### 33.12 Updated Project Structure

Actual structure implemented (augments §3):

```
sky-pulse/
├── .github/
│   └── workflows/
│       ├── ci.yml               # Lint + test + build on every PR
│       ├── deploy-android.yml   # Deploy to Google Play
│       └── deploy-ios.yml       # Deploy to TestFlight / App Store
├── fastlane/
│   ├── Fastfile                 # Android + iOS lanes
│   ├── Appfile                  # App identifiers
│   └── Pluginfile               # firebase_app_distribution plugin
├── functions/
│   ├── src/
│   │   └── index.ts             # submitScore, verifyPurchase, seedDailyChallenge, deleteUserData, generateReferralCode
│   ├── package.json
│   └── tsconfig.json
├── ios/
│   └── SkyPulse/
│       └── PrivacyInfo.xcprivacy   # iOS Privacy Manifest (mandatory May 2024+)
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── Gemfile                      # Ruby gems for Fastlane
├── src/
│   ├── components/
│   │   ├── game/
│   │   │   ├── Bird.tsx
│   │   │   ├── Obstacle.tsx
│   │   │   ├── Coin.tsx
│   │   │   ├── Background.tsx   # Time-of-day theming
│   │   │   ├── ParticleSystem.tsx
│   │   │   └── HUD.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── ScoreCounter.tsx
│   │       └── ProgressBar.tsx
│   ├── config/
│   │   ├── firebase.ts          # Init + anonymous auth
│   │   ├── remoteConfig.ts      # Fetch + getRemoteNumber/String/Bool
│   │   └── ads.ts               # Ad unit IDs by env + platform
│   ├── game/
│   │   ├── constants/
│   │   │   ├── GameConfig.ts    # All game constants (RC-backed)
│   │   │   └── PhysicsConfig.ts
│   │   ├── engine/
│   │   │   ├── GameLoop.ts      # Main tick, time-of-day, ghost recording
│   │   │   ├── PhysicsSystem.ts # matter-js wrapper + custom gravity
│   │   │   ├── CollisionSystem.ts
│   │   │   ├── InputSystem.ts
│   │   │   └── RenderSystem.ts  # Body positions → React layout coords
│   │   ├── entities/
│   │   │   ├── PlayerEntity.ts  # Bird + ghost, flap impulse, fall cap
│   │   │   ├── ObstacleEntity.ts # All 7 obstacle types + zone effects
│   │   │   └── CoinEntity.ts   # Gold + gem + arc pattern generation
│   │   └── systems/
│   │       ├── DifficultySystem.ts
│   │       ├── ScoreSystem.ts
│   │       └── SpawnSystem.ts
│   ├── hooks/
│   │   ├── useGameState.ts
│   │   ├── useAudio.ts
│   │   ├── useHaptics.ts
│   │   ├── useAppState.ts
│   │   └── useNetwork.ts
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── SplashScreen.tsx     # Age gate (birth year picker, not checkbox)
│   │   ├── MainMenuScreen.tsx
│   │   ├── GameScreen.tsx
│   │   ├── GameOverScreen.tsx
│   │   ├── LeaderboardScreen.tsx # Friends tab default
│   │   ├── ShopScreen.tsx
│   │   ├── AchievementsScreen.tsx
│   │   ├── SettingsScreen.tsx   # GDPR Article 17 "Delete My Data"
│   │   ├── DailyChallengeScreen.tsx
│   │   └── PlayerProfileScreen.tsx # Referral code + lifetime stats
│   ├── services/
│   │   ├── AudioService.ts
│   │   ├── AnalyticsService.ts
│   │   ├── AdService.ts         # FTUE grace period, cooldown, UMP gating
│   │   ├── LeaderboardService.ts # Submit via CF only
│   │   ├── StorageService.ts
│   │   ├── NotificationService.ts
│   │   ├── IAPService.ts        # Server-side verification
│   │   └── SecurityService.ts   # freeRASP + SSL pinning
│   ├── store/
│   │   ├── index.ts
│   │   ├── gameSlice.ts
│   │   ├── playerSlice.ts
│   │   └── settingsSlice.ts
│   └── utils/
│       ├── screenDimensions.ts
│       ├── math.ts
│       ├── deviceInfo.ts
│       └── animations.ts
└── __tests__/
    └── unit/
        ├── ScoreSystem.test.ts
        ├── DifficultySystem.test.ts
        └── GameStore.test.ts
```

*Implementation started: 2026-02-17*
*Native project setup (android/ ios/ folders) pending: run `npx react-native@0.73 init SkyPulse`*
