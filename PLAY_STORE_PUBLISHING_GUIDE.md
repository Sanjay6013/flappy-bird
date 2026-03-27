# SkyPulse - Google Play Store Publishing Guide

This comprehensive guide provides step-by-step instructions to prepare and publish your SkyPulse Flappy Bird game to the Google Play Store.

---

## Table of Contents

1. [Pre-requisites](#pre-requisites)
2. [Step 1: Configure App for Production](#step-1-configure-app-for-production)
3. [Step 2: Set Up Google Play Console](#step-2-set-up-google-play-console)
4. [Step 3: Prepare Store Assets](#step-3-prepare-store-assets)
5. [Step 4: Configure App Permissions & Privacy](#step-4-configure-app-permissions--privacy)
6. [Step 5: Build Production APK/AAB](#step-5-build-production-apkaab)
7. [Step 6: Create Store Listing](#step-6-create-store-listing)
8. [Step 7: Upload and Publish](#step-7-upload-and-publish)
9. [Post-Publication](#post-publication)

---

## Pre-requisites

Before starting the publishing process, ensure you have:

- [ ] **Google Play Console Account** - Sign up at https://play.google.com/console ($25 one-time fee)
- [ ] **Android Studio** - For keystore generation and build tools
- [ ] **Node.js 18+** - Already installed based on your project
- [ ] **Production AdMob IDs** - Get from https://apps.admob.com
- [ ] **App Icon Set** - 512x512 PNG for Play Store, various sizes for Android
- [ ] **Screenshots** - At least 2 screenshots (1080x1920 recommended)
- [ ] **Privacy Policy URL** - Required for apps with certain permissions

---

## Step 1: Configure App for Production

### 1.1 Update Version Information

Edit [`app.config.ts`](app.config.ts) to update the version:

```typescript
// Current: version: '1.0.0'
// Update for production release:
version: '1.0.0',  // Semantic versioning
```

Update [`android/app/build.gradle`](android/app/build.gradle):

```gradle
// Line 95-96
versionCode 1          // Increment for each release
versionName "1.0.0"    // User-visible version
```

### 1.2 Replace Test AdMob IDs

Edit [`app.config.ts`](app.config.ts) and replace test IDs with real AdMob IDs:

```typescript
// Replace these test IDs:
'ca-app-pub-3940256099942544~3347511713'  // Android
'ca-app-pub-3940256099942544~1458002511'   // iOS

// With your production IDs from AdMob:
// 'ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy'  // Android
// 'ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy'  // iOS
```

### 1.3 Enable ProGuard/R8 Minification

Edit [`android/app/build.gradle`](android/app/build.gradle), line 69:

```gradle
// Change from:
def enableMinifyInReleaseBuilds = (findProperty('android.enableMinifyInReleaseBuilds') ?: false).toBoolean()

// To (or set in gradle.properties):
def enableMinifyInReleaseBuilds = true
```

Add to [`android/gradle.properties`](android/gradle.properties):

```properties
android.enableMinifyInReleaseBuilds=true
android.enableShrinkResourcesInReleaseBuilds=true
```

### 1.4 Update App Name (Optional)

Edit [`android/app/src/main/res/values/strings.xml`](android/app/src/main/res/values/strings.xml):

```xml
<resources>
    <string name="app_name">Sky Pulse</string>
</resources>
```

### 1.5 Verify Firebase Configuration

Ensure [`google-services.json`](google-services.json) is properly configured with production Firebase project (not test). The current file should be for `sky-pulse-33285`.

---

## Step 2: Set Up Google Play Console

### 2.1 Create Developer Account

1. Go to [Google Play Console](https://play.google.com/console)
2. Sign in with your Google account
3. Pay the one-time $25 registration fee
4. Complete your developer profile (name, email, website)

### 2.2 Create New Application

1. Click **"All apps"** → **"Create app"**
2. Fill in details:
   - **App name**: Sky Pulse
   - **Default language**: English (en)
   - **App type**: Game
   - **Free or Paid**: Free (or set price)
3. Click **Create**

### 2.3 Set Up App Signing

For React Native/Expo apps, Google Play can manage your app signing key:

1. In Play Console → **Release** → **Setup** → **App signing**
2. Under "App signing key", select **"Let Google create and manage my app signing key"**
3. This is recommended for most apps

---

## Step 3: Prepare Store Assets

### 3.1 App Icon

Create a 512x512 PNG icon. Your project already has:
- [`src/assets/images/icon.png`](src/assets/images/icon.png) - 512x512
- [`src/assets/images/adaptive-icon.png`](src/assets/images/adaptive-icon.png) - For Android adaptive icons

**Requirements:**
- 512 x 512 PNG
- Maximum file size: 1024KB
- No transparency (unless using adaptive icons)

### 3.2 Feature Graphic (Optional but Recommended)

- Size: 1024 x 500 PNG
- Shows in Play Store "Featured" section
- Use your game's best screenshot

### 3.3 Screenshots

Required minimum: **2 screenshots** (phone)
Recommended: **4-8 screenshots** (phone + tablet)

| Type | Size | Count |
|------|------|-------|
| Phone screenshots | 1080 x 1920 (9:16) | Minimum 2 |
| 7-inch tablet | 1200 x 1920 | Optional |
| 10-inch tablet | 1920 x 1920 | Optional |

**Suggested screenshots for SkyPulse:**
1. Main menu screen
2. Gameplay screenshot
3. Leaderboard/scores screen
4. Shop/skins screen

### 3.4 Promo Video (Optional)

- YouTube link to a 30-second gameplay video
- Not required but improves conversion

---

## Step 4: Configure App Permissions & Privacy

### 4.1 Review Android Permissions

Your app has these permissions in [`app.config.ts`](app.config.ts):
- `INTERNET` - Required for Firebase, ads, online features
- `ACCESS_NETWORK_STATE` - Check network connectivity
- `VIBRATE` - Haptic feedback
- `POST_NOTIFICATIONS` - Push notifications (Android 13+)

### 4.2 Create Privacy Policy

1. Create a privacy policy page on your website
2. Include:
   - What data you collect
   - How you use the data
   - Third-party services (Firebase, AdMob, etc.)
   - User rights/contact info
3. Get a URL (e.g., https://yourdomain.com/privacy)

### 4.3 Add Privacy Policy to Play Console

1. Go to **App content** → **Privacy policy**
2. Enter your privacy policy URL
3. Confirm the policy is publicly accessible

### 4.4 Data Safety Section

1. Go to **App content** → **Data safety**
2. Click **"Start declaration"**
3. Fill in:
   - **Data collection**: Yes (Firebase, Analytics)
   - **Data types**: Device IDs, Diagnostics, Game activity
   - **Data sharing**: Not shared with third parties
   - **Security**: Encrypted in transit

---

## Step 5: Build Production APK/AAB

### 5.1 Clean Build

```bash
# Clean previous builds
cd android
./gradlew clean
cd ..
```

### 5.2 Build Release APK (with bundled JS)

```bash
# Method 1: Using Gradle directly
cd android
./gradlew assembleRelease

# The APK will be at:
# android/app/build/outputs/apk/release/app-release.apk
```

### 5.3 Build Android App Bundle (AAB) - Recommended for Play Store

```bash
# Build AAB (smaller, optimized for Play Store)
cd android
./gradlew bundleRelease

# The AAB will be at:
# android/app/build/outputs/bundle/release/app-release.aab
```

**Note:** AAB is required if you want to use Play Asset Delivery or if your app exceeds 150MB.

### 5.4 Verify the Build

Check that JS bundle is included in the APK:

```bash
# Check APK contents (should contain assets/index.android.bundle)
unzip -l android/app/build/outputs/apk/release/app-release.apk | grep bundle
```

### 5.5 Create Keystore (First Time Only)

If you don't have a keystore, generate one:

```bash
# Windows (using keytool from JDK)
keytool -genkeypair -v -storetype PKCS12 -keystore sky-pulse-keystore.jks -alias skypulse -keyalg RSA -keysize 2048 -validity 10000

# Follow prompts to enter:
# - Keystore password
# - Key password
# - Your name, organization, etc.
```

### 5.6 Configure Release Signing

Edit [`android/app/build.gradle`](android/app/build.gradle):

```gradle
// Around lines 103-110, add release signing:
signingConfigs {
    debug {
        storeFile file('debug.keystore')
        storePassword 'android'
        keyAlias 'androiddebugkey'
        keyPassword 'android'
    }
    release {
        storeFile file('sky-pulse-keystore.jks')  // Your keystore file
        storePassword 'YOUR_KEYSTORE_PASSWORD'
        keyAlias 'skypulse'
        keyPassword 'YOUR_KEY_PASSWORD'
    }
}

// Then update buildTypes.release:
buildTypes {
    release {
        signingConfig signingConfigs.release  // Use release signing
        // ... rest of config
    }
}
```

**Important:** Add `sky-pulse-keystore.jks` to your `.gitignore`:

```
# .gitignore
android/app/*.jks
```

---

## Step 6: Create Store Listing

### 6.1 Fill Store Metadata

In Play Console → **Main store listing**:

| Field | Value |
|-------|-------|
| **Title** | Sky Pulse |
| **Short description** | (max 80 chars) An addictive flappy bird game with stunning graphics! |
| **Full description** | See below |

**Full Description Template:**
```
🏆 Sky Pulse - The Ultimate Flappy Bird Experience! 🏆

Tap to fly and navigate through challenging obstacles in this addictive endless runner game!

✨ FEATURES:
• Beautiful graphics and smooth animations
• Daily challenges with rewards
• Global leaderboards to compete with friends
• Unlockable skins and customization
• Achievement system
• Season pass with exclusive rewards
• Power-ups and special abilities

🎮 HOW TO PLAY:
• Tap anywhere to make your bird fly
• Avoid pipes and obstacles
• Collect coins for rewards
• Beat your high score!

Download Sky Pulse now and become the ultimate flappy bird champion!

© 2024 Sky Pulse Games
```

### 6.2 Categorization

- **Category**: Arcade
- **Tags**: flappy, bird, game, arcade, endless, runner

### 6.3 Price & Distribution

- **Pricing**: Free (or paid)
- **Countries**: Select all or specific countries
- **Primary**: Android Phone

---

## Step 7: Upload and Publish

### 7.1 Upload the AAB/APK

1. Go to **Release** → **Production**
2. Click **"Create new release"**
3. Upload your AAB/APK file
4. Review the "Deobfuscation files" (optional for Crashlytics)

### 7.2 Release Name

Add a release name (e.g., "v1.0.0 - Initial Release")

### 7.3 Review Rollout

- **Manual**: You choose when to publish
- **Automatic**: Publishes immediately after review

### 7.4 Submit for Review

1. Click **"Review release"**
2. Confirm all sections are complete
3. Click **"Start rollout to Production"**
4. Review and confirm

### 7.5 Wait for Review

- **Typical time**: 1-2 hours to 2 days
- **Check status**: Play Console dashboard

---

## Post-Publication

### 8.1 Monitor Performance

- **Statistics**: Downloads, ratings, crashes
- **Ratings**: Respond to reviews
- **Crashes**: Check Firebase Crashlytics

### 8.2 Prepare Updates

For future updates:

```bash
# 1. Update version in app.config.ts
version: '1.0.1'

# 2. Update versionCode in android/app/build.gradle
versionCode 2          // Increment by 1

# 3. Update versionName
versionName "1.0.1"

# 4. Build new AAB
cd android && ./gradlew bundleRelease

# 5. Upload to Play Console as new release
```

### 8.3 Store Listing Optimization Tips

- Update screenshots periodically
- Add promotional graphics for events
- Respond to user reviews
- Monitor and fix 1-star reviews

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| App rejected for "Sensitive permissions" | Review all permissions in app.config.ts |
| App rejected for "Data safety" | Complete the Data Safety form accurately |
| APK too large | Use AAB, enable ProGuard, remove unused assets |
| Crashes on startup | Check Firebase config, verify JS bundle is included |
| "App not compliant" | Ensure privacy policy is accessible |

### Useful Commands

```bash
# Build with verbose output
cd android && ./gradlew assembleRelease --info

# Check APK size
ls -lh android/app/build/outputs/apk/release/

# Verify bundle is included
unzip -l android/app/build/outputs/apk/release/app-release.apk | findstr "bundle"
```

---

## Quick Checklist

Before publishing, verify:

- [ ] Version updated (versionCode incremented)
- [ ] AdMob IDs replaced with production IDs
- [ ] ProGuard/minification enabled
- [ ] Keystore configured for release builds
- [ ] AAB/APK built successfully
- [ ] App icon (512x512) ready
- [ ] Screenshots (2+ minimum) ready
- [ ] Privacy policy URL ready
- [ ] Privacy policy submitted in Play Console
- [ ] Data Safety form completed
- [ ] All store listing fields filled
- [ ] App tested on real device

---

## Support Resources

- [Google Play Console Help](https://developer.android.com/distribute/console)
- [React Native Publishing Guide](https://reactnative.dev/docs/signed-apk-android)
- [Expo EAS Build](https://docs.expo.dev/build/eas-json/)
- [AdMob Policy Center](https://support.google.com/admob/answer/6363310)

---

**Happy Publishing! 🚀**

Your Sky Pulse game is ready for the world!
