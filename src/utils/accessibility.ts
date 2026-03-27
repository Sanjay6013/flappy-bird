/**
 * Sky Pulse — Accessibility Utilities
 */
import {AccessibilityInfo, Platform} from 'react-native';

export async function isScreenReaderEnabled(): Promise<boolean> {
  return AccessibilityInfo.isScreenReaderEnabled();
}

export function announceForAccessibility(message: string): void {
  AccessibilityInfo.announceForAccessibility(message);
}

export type ColorVisionMode = 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia';

export const COLOR_PALETTES: Record<
  ColorVisionMode,
  {
    obstacle: string;
    coin: string;
    gem: string;
    danger: string;
    success: string;
  }
> = {
  normal: {
    obstacle: '#2ECC71',
    coin: '#FFD700',
    gem: '#A855F7',
    danger: '#FF5252',
    success: '#69F0AE',
  },
  deuteranopia: {
    obstacle: '#0072B2',
    coin: '#E69F00',
    gem: '#CC79A7',
    danger: '#D55E00',
    success: '#009E73',
  },
  protanopia: {
    obstacle: '#0072B2',
    coin: '#E69F00',
    gem: '#CC79A7',
    danger: '#D55E00',
    success: '#009E73',
  },
  tritanopia: {
    obstacle: '#332288',
    coin: '#DDCC77',
    gem: '#CC6677',
    danger: '#882255',
    success: '#44AA99',
  },
};

export function getAccessibleMinTapSize(): {width: number; height: number} {
  return Platform.OS === 'ios' ? {width: 44, height: 44} : {width: 48, height: 48};
}
