/**
 * Sky Pulse — Device Info Utilities
 */

import DeviceInfo from 'react-native-device-info';
import {Platform} from 'react-native';

let _isLowEnd: boolean | null = null;

export async function isLowEndDevice(): Promise<boolean> {
  if (_isLowEnd !== null) return _isLowEnd;

  const ram = await DeviceInfo.getTotalMemory();
  const ramGB = ram / (1024 * 1024 * 1024);

  _isLowEnd = ramGB < 2; // < 2GB RAM = low-end
  return _isLowEnd;
}

export function getDeviceId(): string {
  return DeviceInfo.getUniqueIdSync();
}

export function getAppVersion(): string {
  return `${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`;
}

export function getPlatform(): 'ios' | 'android' {
  return Platform.OS as 'ios' | 'android';
}
