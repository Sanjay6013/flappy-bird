import {TextStyle} from 'react-native';

export const typography = {
  h1: {fontSize: 48, fontWeight: '800'} as TextStyle,
  h2: {fontSize: 28, fontWeight: '800'} as TextStyle,
  h3: {fontSize: 20, fontWeight: '700'} as TextStyle,
  body: {fontSize: 16, fontWeight: '400'} as TextStyle,
  bodyBold: {fontSize: 16, fontWeight: '700'} as TextStyle,
  label: {fontSize: 14, fontWeight: '600'} as TextStyle,
  caption: {fontSize: 12, fontWeight: '500'} as TextStyle,
  small: {fontSize: 11, fontWeight: '500'} as TextStyle,
  score: {fontSize: 52, fontWeight: '900'} as TextStyle,
  scoreHuge: {fontSize: 80, fontWeight: '900'} as TextStyle,
  button: {fontSize: 16, fontWeight: '700'} as TextStyle,
  buttonSmall: {fontSize: 13, fontWeight: '700'} as TextStyle,
} as const;
