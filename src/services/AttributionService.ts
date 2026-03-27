/**
 * Sky Pulse — Attribution Service (Tenjin MMP)
 * Tracks user acquisition attribution and purchase events.
 *
 * Tenjin is used as the Mobile Measurement Partner for:
 * - Install attribution (organic vs paid UA)
 * - Purchase event tracking (revenue attribution to ad campaigns)
 * - Custom event tracking (retention, FTUE, ad impressions)
 *
 * All Tenjin calls are wrapped in try/catch to ensure the game
 * never crashes due to attribution SDK issues.
 *
 * Setup:
 * 1. Install: npm install react-native-tenjin
 * 2. Replace 'YOUR_TENJIN_SDK_KEY' with your actual Tenjin API key
 * 3. Call AttributionService.init() once on app startup (e.g. in App.tsx)
 */

class AttributionServiceClass {
  private initialized = false;

  /**
   * Initialize Tenjin SDK. Must be called once at app startup.
   * Safe to call multiple times; subsequent calls are no-ops.
   */
  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      const Tenjin = require('react-native-tenjin');
      if (Tenjin?.default) {
        // Initialize with API key from environment
        // TODO: Replace with your actual Tenjin SDK key from https://dashboard.tenjin.com
        await Tenjin.default.init('YOUR_TENJIN_SDK_KEY');
        await Tenjin.default.connect();
        this.initialized = true;
      }
    } catch {
      console.warn('[AttributionService] Tenjin SDK not available');
    }
  }

  /**
   * Track an in-app purchase event for revenue attribution.
   * Call this after successful receipt verification from the server.
   *
   * @param productId - The IAP product identifier (e.g. 'com.skypulse.gems_small')
   * @param priceUsd  - The price in USD (e.g. 0.99)
   * @param currencyCode - ISO 4217 currency code (defaults to 'USD')
   */
  trackPurchase(productId: string, priceUsd: number, currencyCode: string = 'USD'): void {
    if (!this.initialized) return;
    try {
      const Tenjin = require('react-native-tenjin');
      Tenjin.default.transaction(productId, currencyCode, 1, priceUsd);
    } catch {
      // Silently fail — attribution should never crash the game
    }
  }

  /**
   * Track a custom event by name, optionally with a string value.
   * Used for retention tracking, FTUE steps, and custom analytics.
   *
   * @param eventName - Event identifier (e.g. 'retention_d1', 'ftue_first_game')
   * @param value     - Optional string value for the event
   */
  trackCustomEvent(eventName: string, value?: string): void {
    if (!this.initialized) return;
    try {
      const Tenjin = require('react-native-tenjin');
      if (value) {
        Tenjin.default.eventWithNameAndValue(eventName, value);
      } else {
        Tenjin.default.eventWithName(eventName);
      }
    } catch {
      // Silently fail
    }
  }

  /**
   * Track an ad impression for ad revenue attribution.
   * Call this from the ad callback when an ad is shown.
   *
   * @param adType  - Type of ad ('rewarded', 'interstitial', 'banner')
   * @param revenue - Estimated revenue for this impression in USD
   */
  trackAdImpression(adType: string, revenue: number): void {
    if (!this.initialized) return;
    this.trackCustomEvent('ad_impression', `${adType}_${revenue}`);
  }

  /**
   * Track retention milestone (D1, D7, D30, etc.).
   * Should be called when the user opens the app on the corresponding day.
   *
   * @param day - The retention day number (1, 7, 30, etc.)
   */
  trackRetention(day: number): void {
    this.trackCustomEvent(`retention_d${day}`);
  }

  /**
   * Track a first-time user experience (FTUE) step.
   * Used to measure onboarding funnel completion.
   *
   * @param step - The FTUE step name (e.g. 'first_game', 'first_score_10', 'tutorial_complete')
   */
  trackFTUEStep(step: string): void {
    this.trackCustomEvent(`ftue_${step}`);
  }
}

export const AttributionService = new AttributionServiceClass();
