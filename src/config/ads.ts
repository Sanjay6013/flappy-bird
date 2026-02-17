/**
 * Sky Pulse — Ads Configuration
 *
 * Ad unit IDs by platform + environment.
 * Replace REPLACE_WITH_* placeholders after AdMob setup.
 */

import {Platform} from 'react-native';

const ENV = process.env.APP_ENV ?? 'development';

interface AdUnitIds {
  interstitial: string;
  rewarded: string;
  banner: string;
}

const IOS_TEST_IDS: AdUnitIds = {
  interstitial: 'ca-app-pub-3940256099942544/4411468910',
  rewarded: 'ca-app-pub-3940256099942544/1712485313',
  banner: 'ca-app-pub-3940256099942544/2934735716',
};

const ANDROID_TEST_IDS: AdUnitIds = {
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  banner: 'ca-app-pub-3940256099942544/6300978111',
};

const IOS_PROD_IDS: AdUnitIds = {
  interstitial: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_INTERSTITIAL_IOS',
  rewarded: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_REWARDED_IOS',
  banner: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_BANNER_IOS',
};

const ANDROID_PROD_IDS: AdUnitIds = {
  interstitial: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_INTERSTITIAL_ANDROID',
  rewarded: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_REWARDED_ANDROID',
  banner: 'ca-app-pub-REPLACE_WITH_PROD/REPLACE_BANNER_ANDROID',
};

function getAdUnitIds(): AdUnitIds {
  const isIOS = Platform.OS === 'ios';
  if (ENV === 'production') {
    return isIOS ? IOS_PROD_IDS : ANDROID_PROD_IDS;
  }
  // development + staging → test IDs
  return isIOS ? IOS_TEST_IDS : ANDROID_TEST_IDS;
}

export const AD_UNIT_IDS = getAdUnitIds();
