/**
 * Sky Pulse — Screen Dimensions
 */

import {Dimensions, Platform, StatusBar} from 'react-native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

const STATUS_BAR_HEIGHT =
  Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0;

export const SCREEN = {
  WIDTH: SCREEN_WIDTH,
  HEIGHT: SCREEN_HEIGHT,
  SAFE_HEIGHT: SCREEN_HEIGHT - STATUS_BAR_HEIGHT,
  STATUS_BAR_HEIGHT,
  ASPECT_RATIO: SCREEN_WIDTH / SCREEN_HEIGHT,
};

export function scaleWidth(base: number, designWidth = 390): number {
  return (SCREEN_WIDTH / designWidth) * base;
}

export function scaleHeight(base: number, designHeight = 844): number {
  return (SCREEN_HEIGHT / designHeight) * base;
}

export function scale(base: number, designWidth = 390): number {
  return scaleWidth(base, designWidth);
}
