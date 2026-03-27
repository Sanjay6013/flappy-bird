/**
 * Sky Pulse — Privacy & Compliance Service
 * Handles ATT (iOS), GDPR/UMP consent, COPPA age gate enforcement.
 */
import {Platform} from 'react-native';
import {useSettingsStore} from '@/store/settingsSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {GAME_CONFIG} from '@/game/constants/GameConfig';
import {AnalyticsService} from './AnalyticsService';

class PrivacyServiceClass {
  private attPrompted = false;
  private umpConsentObtained = false;

  /**
   * Request iOS App Tracking Transparency permission.
   * Should only be called after 3rd game over, NOT on first launch.
   */
  async requestATT(): Promise<boolean> {
    if (Platform.OS !== 'ios' || this.attPrompted) return false;

    try {
      const {check, request, PERMISSIONS, RESULTS} = require('react-native-permissions');
      const status = await check(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);

      if (status === RESULTS.DENIED) {
        const result = await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
        this.attPrompted = true;
        const granted = result === RESULTS.GRANTED;
        useSettingsStore.getState().setATTGranted(granted);

        AnalyticsService.trackEvent('att_response', {
          granted: granted ? 'true' : 'false',
        });

        return granted;
      }

      return status === RESULTS.GRANTED;
    } catch {
      return false;
    }
  }

  /**
   * Check if ATT soft-ask should be shown.
   * Trigger after player's 3rd game over.
   */
  shouldShowATTSoftAsk(totalGamesPlayed: number): boolean {
    if (Platform.OS !== 'ios') return false;
    if (this.attPrompted) return false;
    if (useSettingsStore.getState().attGranted !== null) return false;
    return totalGamesPlayed >= GAME_CONFIG.FTUE_ATT_PROMPT_AFTER;
  }

  /**
   * Initialize Google UMP consent for GDPR compliance.
   * Must be called before any ad requests.
   */
  async initializeUMPConsent(): Promise<boolean> {
    try {
      const {AdsConsent, AdsConsentStatus} = require('react-native-google-mobile-ads');

      const consentInfo = await AdsConsent.requestInfoUpdate();

      if (
        consentInfo.status === AdsConsentStatus.REQUIRED ||
        consentInfo.status === AdsConsentStatus.UNKNOWN
      ) {
        const result = await AdsConsent.loadAndShowConsentFormIfRequired();
        this.umpConsentObtained = result.status === AdsConsentStatus.OBTAINED;
      } else {
        this.umpConsentObtained =
          consentInfo.status === AdsConsentStatus.OBTAINED ||
          consentInfo.status === AdsConsentStatus.NOT_REQUIRED;
      }

      useSettingsStore.getState().setConsentObtained(this.umpConsentObtained);
      return this.umpConsentObtained;
    } catch {
      // UMP SDK may not be available
      return true; // Allow ads to load if consent SDK fails
    }
  }

  /**
   * Apply COPPA restrictions for under-age users.
   * Called after age gate completion.
   */
  applyCOPPARestrictions(): void {
    const {isUnderAge} = usePlayerStore.getState();
    if (!isUnderAge) return;

    // Disable behavioral ad tracking
    try {
      const mobileAds = require('react-native-google-mobile-ads').default;
      mobileAds().setRequestConfiguration({
        tagForChildDirectedTreatment: true,
        tagForUnderAgeOfConsent: true,
      });
    } catch {
      // Ads SDK not available
    }

    // Disable push notifications for children
    useSettingsStore.getState().setNotifications(false);

    AnalyticsService.trackEvent('coppa_restrictions_applied', {});
  }

  /**
   * Check if leaderboard/social features should be enabled.
   * Disabled for under-age users.
   */
  areSocialFeaturesEnabled(): boolean {
    return !usePlayerStore.getState().isUnderAge;
  }

  /**
   * Check if notification opt-in prompt should be shown.
   * Trigger after 3rd game over, NOT on first launch.
   */
  shouldShowNotificationPrompt(totalGamesPlayed: number): boolean {
    if (useSettingsStore.getState().notificationsEnabled) return false;
    if (usePlayerStore.getState().isUnderAge) return false;
    return totalGamesPlayed === GAME_CONFIG.FTUE_NOTIFICATION_PROMPT_AFTER;
  }

  isConsentObtained(): boolean {
    return this.umpConsentObtained;
  }
}

export const PrivacyService = new PrivacyServiceClass();
