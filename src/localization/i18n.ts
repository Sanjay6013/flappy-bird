/**
 * Sky Pulse — i18next Initialization
 *
 * Language detection via react-native-localize. Falls back to English.
 * Supported: en, hi, id, pt (Portuguese BR).
 */

import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import en from './locales/en.json';
import hi from './locales/hi.json';
import id from './locales/id.json';
import pt from './locales/pt.json';

const resources = {
  en: {translation: en},
  hi: {translation: hi},
  id: {translation: id},
  pt: {translation: pt},
};

const SUPPORTED_LANGUAGES = Object.keys(resources);

function getDeviceLanguage(): string {
  const locales = RNLocalize.getLocales();
  for (const locale of locales) {
    if (SUPPORTED_LANGUAGES.includes(locale.languageCode)) {
      return locale.languageCode;
    }
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
export {SUPPORTED_LANGUAGES};
