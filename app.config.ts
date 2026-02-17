import {ExpoConfig, ConfigContext} from 'expo/config';
import fs from 'fs';

const iosGoogleServices = './ios/SkyPulse/GoogleService-Info.plist';

export default ({config}: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Sky Pulse',
  slug: 'sky-pulse',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './src/assets/images/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    backgroundColor: '#1a1a2e',
  },
  ios: {
    bundleIdentifier: 'com.skypulse',
    supportsTablet: false,
    ...(fs.existsSync(iosGoogleServices) ? {googleServicesFile: iosGoogleServices} : {}),
    infoPlist: {
      NSUserNotificationsUsageDescription:
        'We send daily challenge reminders and milestone notifications.',
    },
  },
  android: {
    package: 'com.skypulse',
    googleServicesFile: './google-services.json',
    adaptiveIcon: {
      foregroundImage: './src/assets/images/adaptive-icon.png',
      backgroundColor: '#1a1a2e',
    },
    permissions: [
      'INTERNET',
      'ACCESS_NETWORK_STATE',
      'VIBRATE',
      'POST_NOTIFICATIONS',
    ],
  },
  plugins: [
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    '@react-native-firebase/crashlytics',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: 'ca-app-pub-3940256099942544~3347511713', // test ID — replace with real
        iosAppId: 'ca-app-pub-3940256099942544~1458002511',     // test ID — replace with real
      },
    ],
  ],
  extra: {
    firebaseProjectId: 'sky-pulse-33285',
    eas: {
      projectId: 'bb51da37-aeb2-41f3-9fb6-c9f4b3cf9e3b',
    },
  },
});
