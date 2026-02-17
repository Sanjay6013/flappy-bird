/**
 * Sky Pulse — Firebase Remote Config
 *
 * ALL gameplay constants are pulled from Remote Config.
 * Local fallbacks are used until first successful fetch.
 */

import remoteConfig from '@react-native-firebase/remote-config';
import {GAME_CONFIG} from '@/game/constants/GameConfig';

const FETCH_INTERVAL_SECONDS = __DEV__ ? 0 : 3600; // 1h in prod, instant in dev

const DEFAULTS: Record<string, string | number | boolean> = {
  // Physics
  gravity: GAME_CONFIG.GRAVITY,
  flap_impulse: GAME_CONFIG.FLAP_IMPULSE,
  max_fall_speed: GAME_CONFIG.MAX_FALL_SPEED,
  hitbox_forgiveness: GAME_CONFIG.HITBOX_FORGIVENESS,

  // Obstacles
  obstacle_speed_base: GAME_CONFIG.OBSTACLE_SPEED_BASE,
  obstacle_speed_max: GAME_CONFIG.OBSTACLE_SPEED_MAX,
  obstacle_spawn_interval_ms: GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS,
  gap_size_initial: GAME_CONFIG.GAP_SIZE_INITIAL,
  gap_size_min: GAME_CONFIG.GAP_SIZE_MIN,

  // FTUE
  ftue_ad_grace_games: GAME_CONFIG.FTUE_AD_GRACE_GAMES,
  ftue_notification_prompt_after: GAME_CONFIG.FTUE_NOTIFICATION_PROMPT_AFTER,
  ftue_att_prompt_after: GAME_CONFIG.FTUE_ATT_PROMPT_AFTER,

  // Ads
  interstitial_cooldown_ms: GAME_CONFIG.INTERSTITIAL_COOLDOWN_MS,
  interstitial_every_n_games: GAME_CONFIG.INTERSTITIAL_EVERY_N_GAMES,

  // Monetization
  starter_pack_show_after_minutes: 240, // 4h gameplay
  starter_pack_show_before_minutes: 480, // 8h gameplay
  weekly_skin_enabled: true,

  // LiveOps flags (overridden by seasonal events)
  seasonal_event_id: '',
  seasonal_event_active: false,
  seasonal_bg_theme: 'default',
};

export async function initRemoteConfig(): Promise<void> {
  const config = remoteConfig();

  await config.setDefaults(DEFAULTS);

  await config.setConfigSettings({
    minimumFetchIntervalMillis: FETCH_INTERVAL_SECONDS * 1000,
  });

  try {
    const fetched = await config.fetchAndActivate();
    if (__DEV__) {
      console.log('[RemoteConfig] Activated:', fetched);
    }
  } catch (error) {
    console.error('[RemoteConfig] Fetch failed, using defaults:', error);
  }
}

export function getRemoteString(key: string, fallback: string): string {
  try {
    const value = remoteConfig().getValue(key).asString();
    return value || fallback;
  } catch {
    return fallback;
  }
}

export function getRemoteNumber(key: string, fallback: number): number {
  try {
    const value = remoteConfig().getValue(key).asNumber();
    return isNaN(value) ? fallback : value;
  } catch {
    return fallback;
  }
}

export function getRemoteBool(key: string, fallback: boolean): boolean {
  try {
    return remoteConfig().getValue(key).asBoolean();
  } catch {
    return fallback;
  }
}
