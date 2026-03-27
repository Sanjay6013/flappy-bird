import {ViewStyle} from 'react-native';

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 12,
    shadowOpacity: 0.3,
    elevation: 6,
  } as ViewStyle,
  modal: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowRadius: 24,
    shadowOpacity: 0.5,
    elevation: 12,
  } as ViewStyle,
  button: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 6,
    shadowOpacity: 0.25,
    elevation: 3,
  } as ViewStyle,
  glow: {
    shadowColor: '#FFD700',
    shadowOffset: {width: 0, height: 0},
    shadowRadius: 8,
    shadowOpacity: 0.35,
    elevation: 4,
  } as ViewStyle,
} as const;
