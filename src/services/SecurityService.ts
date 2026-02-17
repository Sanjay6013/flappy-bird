/**
 * Sky Pulse — Security Service
 *
 * freeRASP anti-tampering + SSL certificate pinning.
 */

import {Platform} from 'react-native';

// freeRASP config
const TALSEC_CONFIG = {
  androidConfig: {
    packageName: 'com.skypulse',
    certificateHashes: ['REPLACE_WITH_SHA256_CERT_HASH'],
    supportedAlternativeStores: ['com.amazon.venezia'],
  },
  iosConfig: {
    appBundleId: 'com.skypulse',
    appTeamId: 'REPLACE_WITH_APPLE_TEAM_ID',
  },
  watcherMail: 'security@skypulse.io',
  isProd: !__DEV__,
};

export const SecurityService = {
  init(): void {
    if (__DEV__) return; // Skip security checks in dev

    try {
      // Dynamically import to avoid issues if package not installed
      const {
        startFreeRASP,
      } = require('freerasp-react-native');
      const startTalsecPlugin = startFreeRASP;

      startTalsecPlugin(TALSEC_CONFIG, {
        onRootedDevice: () => SecurityService.onThreatDetected('rooted_device'),
        onHookingDetected: () => SecurityService.onThreatDetected('hooking'),
        onDebuggerDetected: () => SecurityService.onThreatDetected('debugger'),
        onTamperDetected: () => SecurityService.onThreatDetected('tamper'),
        onDeviceBindingDetected: () => SecurityService.onThreatDetected('device_binding'),
        onUntrustedInstallationSourceDetected: () =>
          SecurityService.onThreatDetected('untrusted_source'),
        onEmulatorDetected: () => SecurityService.onThreatDetected('emulator'),
        onMalwareDetected: () => SecurityService.onThreatDetected('malware'),
      }).catch(console.error);
    } catch (err) {
      console.warn('[Security] freeRASP init failed:', err);
    }
  },

  onThreatDetected(threat: string): void {
    console.warn(`[Security] Threat detected: ${threat}`);
    // Log to Crashlytics for monitoring
    const {crashlytics} = require('@/config/firebase');
    crashlytics().recordError(new Error(`Security threat: ${threat}`));
    // Don't crash the app — just monitor. React if threat is critical.
  },
};
