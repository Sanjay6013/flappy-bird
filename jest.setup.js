/* eslint-disable no-undef */

// AsyncStorage mock
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Firebase mocks
jest.mock('@react-native-firebase/app', () => ({
  __esModule: true,
  default: () => ({}),
}));

jest.mock('@react-native-firebase/analytics', () => () => ({
  logEvent: jest.fn(),
  setUserId: jest.fn(),
  setUserProperties: jest.fn(),
  logScreenView: jest.fn(),
}));

jest.mock('@react-native-firebase/remote-config', () => () => ({
  fetchAndActivate: jest.fn(),
  getValue: jest.fn(() => ({asNumber: () => 0, asBoolean: () => false, asString: () => ''})),
  getAll: jest.fn(() => ({})),
}));

jest.mock('@react-native-firebase/crashlytics', () => () => ({
  recordError: jest.fn(),
  setAttribute: jest.fn(),
  log: jest.fn(),
}));

jest.mock('@react-native-firebase/firestore', () => () => ({
  collection: jest.fn(() => ({
    doc: jest.fn(() => ({
      get: jest.fn(() => Promise.resolve({exists: false, data: () => ({})})),
      set: jest.fn(),
    })),
  })),
}));

jest.mock('@react-native-firebase/auth', () => () => ({
  currentUser: null,
  signInAnonymously: jest.fn(),
  onAuthStateChanged: jest.fn(),
}));

jest.mock('@react-native-firebase/functions', () => () => ({
  httpsCallable: jest.fn(() => jest.fn()),
}));

jest.mock('@react-native-firebase/messaging', () => () => ({
  getToken: jest.fn(),
  requestPermission: jest.fn(),
  onMessage: jest.fn(),
}));

jest.mock('@react-native-firebase/perf', () => () => ({
  startTrace: jest.fn(() => Promise.resolve({putMetric: jest.fn(), stop: jest.fn()})),
}));

// react-native-sound mock
jest.mock('react-native-sound', () => {
  const mock = jest.fn().mockImplementation(() => ({
    play: jest.fn(),
    stop: jest.fn(),
    release: jest.fn(),
    setVolume: jest.fn(),
    setNumberOfLoops: jest.fn(),
  }));
  mock.setCategory = jest.fn();
  mock.MAIN_BUNDLE = '';
  return mock;
});

// react-native-haptic-feedback mock
jest.mock('react-native-haptic-feedback', () => ({
  trigger: jest.fn(),
}));

// react-native-reanimated mock
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);

// react-native-iap mock
jest.mock('react-native-iap', () => ({
  initConnection: jest.fn(),
  getProducts: jest.fn(() => []),
  requestPurchase: jest.fn(),
  purchaseUpdatedListener: jest.fn(() => ({remove: jest.fn()})),
  purchaseErrorListener: jest.fn(() => ({remove: jest.fn()})),
  finishTransaction: jest.fn(),
}));

// NetInfo mock
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({isConnected: true, type: 'wifi'})),
}));

// react-native-google-mobile-ads mock
jest.mock('react-native-google-mobile-ads', () => ({
  InterstitialAd: {createForAdRequest: jest.fn(() => ({load: jest.fn(), show: jest.fn(), addAdEventListener: jest.fn(() => jest.fn())}))},
  RewardedAd: {createForAdRequest: jest.fn(() => ({load: jest.fn(), show: jest.fn(), addAdEventListener: jest.fn(() => jest.fn())}))},
  AdEventType: {LOADED: 'loaded', ERROR: 'error', CLOSED: 'closed'},
  RewardedAdEventType: {LOADED: 'loaded', EARNED_REWARD: 'earned_reward'},
  TestIds: {INTERSTITIAL: 'test-interstitial', REWARDED: 'test-rewarded'},
}));

// react-native-permissions mock
jest.mock('react-native-permissions', () => ({
  request: jest.fn(),
  check: jest.fn(),
  PERMISSIONS: {IOS: {APP_TRACKING_TRANSPARENCY: 'app_tracking'}},
  RESULTS: {GRANTED: 'granted', DENIED: 'denied'},
}));

// react-native-share mock
jest.mock('react-native-share', () => ({
  default: {open: jest.fn()},
}));

// react-native-view-shot mock
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(),
}));

// SQLite mock
jest.mock('react-native-sqlite-storage', () => ({
  openDatabase: jest.fn(() => Promise.resolve({executeSql: jest.fn(() => Promise.resolve([{rows: {length: 0, item: jest.fn(), raw: jest.fn(() => [])}}])), close: jest.fn()})),
  enablePromise: jest.fn(),
}));

// Notifee mock
jest.mock('@notifee/react-native', () => ({
  createChannel: jest.fn(),
  createTriggerNotification: jest.fn(),
  cancelAllNotifications: jest.fn(),
  getTriggerNotifications: jest.fn(() => Promise.resolve([])),
  TriggerType: {TIMESTAMP: 0},
  AndroidImportance: {DEFAULT: 3, HIGH: 4},
}));
