/**
 * Sky Pulse — Security Service
 *
 * freeRASP anti-tampering + SSL certificate pinning.
 * Tracks individual threat types for leaderboard gating.
 */

import {Platform} from 'react-native';

export interface ThreatDetection {
  rooted: boolean;
  hooking: boolean;
  debugger: boolean;
  tamper: boolean;
  deviceBinding: boolean;
  untrustedSource: boolean;
  emulator: boolean;
  malware: boolean;
}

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

class SecurityServiceClass {
  private threats: ThreatDetection = {
    rooted: false,
    hooking: false,
    debugger: false,
    tamper: false,
    deviceBinding: false,
    untrustedSource: false,
    emulator: false,
    malware: false,
  };

  init(): void {
    if (__DEV__) return;

    try {
      const {startFreeRASP} = require('freerasp-react-native');

      startFreeRASP(TALSEC_CONFIG, {
        onRootedDevice: () => this.onThreat('rooted'),
        onHookingDetected: () => this.onThreat('hooking'),
        onDebuggerDetected: () => this.onThreat('debugger'),
        onTamperDetected: () => this.onThreat('tamper'),
        onDeviceBindingDetected: () => this.onThreat('deviceBinding'),
        onUntrustedInstallationSourceDetected: () => this.onThreat('untrustedSource'),
        onEmulatorDetected: () => this.onThreat('emulator'),
        onMalwareDetected: () => this.onThreat('malware'),
      }).catch(console.error);
    } catch (err) {
      console.warn('[Security] freeRASP init failed:', err);
    }

    // Initialize SSL certificate pinning
    this.initSSLPinning();
  }

  private onThreat(type: keyof ThreatDetection): void {
    this.threats[type] = true;
    console.warn(`[Security] Threat detected: ${type}`);

    try {
      const crashlytics = require('@react-native-firebase/crashlytics').default;
      crashlytics().setAttribute(`threat_${type}`, 'true');
      crashlytics().recordError(new Error(`Security threat: ${type}`));
    } catch {
      // Crashlytics not available
    }
  }

  private initSSLPinning(): void {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      try {
        const {initializeSslPinning} = require('react-native-ssl-public-key-pinning');
        initializeSslPinning({
          'firestore.googleapis.com': {
            includeSubdomains: true,
            publicKeyHashes: ['REPLACE_WITH_FIREBASE_PIN_HASH'],
          },
        }).catch(console.error);
      } catch {
        console.warn('[Security] SSL pinning init failed');
      }
    }
  }

  getThreats(): ThreatDetection {
    return {...this.threats};
  }

  isSecure(): boolean {
    return !this.threats.rooted && !this.threats.tamper && !this.threats.hooking;
  }

  isLeaderboardAllowed(): boolean {
    return this.isSecure() && !this.threats.emulator;
  }
}

export const SecurityService = new SecurityServiceClass();
