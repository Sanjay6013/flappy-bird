/**
 * Sky Pulse — GameConfig unit tests
 *
 * Validates all hardcoded fallback constants match requirements.
 * These constants are the source of truth before Remote Config loads.
 */

import {GAME_CONFIG} from '../../src/game/constants/GameConfig';

describe('physics constants', () => {
  it('GRAVITY matches requirement (0.65)', () => {
    expect(GAME_CONFIG.GRAVITY).toBe(0.65);
  });

  it('FLAP_IMPULSE is negative (upward)', () => {
    expect(GAME_CONFIG.FLAP_IMPULSE).toBeLessThan(0);
  });

  it('FLAP_IMPULSE matches requirement (-12.5)', () => {
    expect(GAME_CONFIG.FLAP_IMPULSE).toBe(-12.5);
  });

  it('MAX_FALL_SPEED matches requirement (14.0)', () => {
    expect(GAME_CONFIG.MAX_FALL_SPEED).toBe(14.0);
  });

  it('HITBOX_FORGIVENESS is 85% (0.85)', () => {
    expect(GAME_CONFIG.HITBOX_FORGIVENESS).toBe(0.85);
  });
});

describe('obstacle constants', () => {
  it('OBSTACLE_SPEED_BASE matches requirement (3.5)', () => {
    expect(GAME_CONFIG.OBSTACLE_SPEED_BASE).toBe(3.5);
  });

  it('OBSTACLE_SPEED_MAX matches requirement (7.0)', () => {
    expect(GAME_CONFIG.OBSTACLE_SPEED_MAX).toBe(7.0);
  });

  it('base speed is less than max speed', () => {
    expect(GAME_CONFIG.OBSTACLE_SPEED_BASE).toBeLessThan(GAME_CONFIG.OBSTACLE_SPEED_MAX);
  });

  it('GAP_SIZE_INITIAL is larger than GAP_SIZE_MIN', () => {
    expect(GAME_CONFIG.GAP_SIZE_INITIAL).toBeGreaterThan(GAME_CONFIG.GAP_SIZE_MIN);
  });

  it('GAP_SIZE_INITIAL is 220', () => {
    expect(GAME_CONFIG.GAP_SIZE_INITIAL).toBe(220);
  });

  it('GAP_SIZE_MIN is 140', () => {
    expect(GAME_CONFIG.GAP_SIZE_MIN).toBe(140);
  });
});

describe('performance targets', () => {
  it('TARGET_FPS is 60', () => {
    expect(GAME_CONFIG.TARGET_FPS).toBe(60);
  });

  it('LOW_END_FPS is 30', () => {
    expect(GAME_CONFIG.LOW_END_FPS).toBe(30);
  });
});

describe('FTUE constants', () => {
  it('FTUE_AD_GRACE_GAMES is 5 (no ads in first 5 games)', () => {
    expect(GAME_CONFIG.FTUE_AD_GRACE_GAMES).toBe(5);
  });

  it('FTUE_NOTIFICATION_PROMPT_AFTER is 3 (prompt after 3rd game over)', () => {
    expect(GAME_CONFIG.FTUE_NOTIFICATION_PROMPT_AFTER).toBe(3);
  });

  it('FTUE_ATT_PROMPT_AFTER is 3 (iOS ATT after 3rd game over)', () => {
    expect(GAME_CONFIG.FTUE_ATT_PROMPT_AFTER).toBe(3);
  });
});

describe('ad cooldown constants', () => {
  it('INTERSTITIAL_COOLDOWN_MS is 60 seconds', () => {
    expect(GAME_CONFIG.INTERSTITIAL_COOLDOWN_MS).toBe(60_000);
  });

  it('INTERSTITIAL_EVERY_N_GAMES is 3', () => {
    expect(GAME_CONFIG.INTERSTITIAL_EVERY_N_GAMES).toBe(3);
  });
});

describe('score milestones', () => {
  it('contains milestone at 10', () => {
    expect(GAME_CONFIG.SCORE_MILESTONES).toContain(10);
  });

  it('contains milestone at 25', () => {
    expect(GAME_CONFIG.SCORE_MILESTONES).toContain(25);
  });

  it('contains milestone at 50', () => {
    expect(GAME_CONFIG.SCORE_MILESTONES).toContain(50);
  });

  it('contains milestone at 100', () => {
    expect(GAME_CONFIG.SCORE_MILESTONES).toContain(100);
  });

  it('milestones are in ascending order', () => {
    const milestones = [...GAME_CONFIG.SCORE_MILESTONES];
    const sorted = [...milestones].sort((a, b) => a - b);
    expect(milestones).toEqual(sorted);
  });

  it('has at least 4 milestones', () => {
    expect(GAME_CONFIG.SCORE_MILESTONES.length).toBeGreaterThanOrEqual(4);
  });
});

describe('difficulty tiers', () => {
  it('has 5 difficulty tiers', () => {
    expect(GAME_CONFIG.DIFFICULTY_TIERS).toHaveLength(5);
  });

  it('first tier starts at score 0', () => {
    expect(GAME_CONFIG.DIFFICULTY_TIERS[0].minScore).toBe(0);
  });

  it('last tier has Infinity as maxScore (endless progression)', () => {
    const lastTier = GAME_CONFIG.DIFFICULTY_TIERS[GAME_CONFIG.DIFFICULTY_TIERS.length - 1];
    expect(lastTier.maxScore).toBe(Infinity);
  });

  it('gap size decreases with each tier (harder gaps)', () => {
    const tiers = GAME_CONFIG.DIFFICULTY_TIERS;
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].gapSize).toBeLessThan(tiers[i - 1].gapSize);
    }
  });

  it('speed multiplier increases with each tier', () => {
    const tiers = GAME_CONFIG.DIFFICULTY_TIERS;
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].speedMultiplier).toBeGreaterThan(tiers[i - 1].speedMultiplier);
    }
  });

  it('tiers cover continuous score ranges (no gaps)', () => {
    const tiers = GAME_CONFIG.DIFFICULTY_TIERS;
    for (let i = 1; i < tiers.length; i++) {
      // Next tier minScore should be prev maxScore + 1
      expect(tiers[i].minScore).toBe(tiers[i - 1].maxScore + 1);
    }
  });

  it('first tier speed multiplier is 1.0 (baseline)', () => {
    expect(GAME_CONFIG.DIFFICULTY_TIERS[0].speedMultiplier).toBe(1.0);
  });

  it('minimum gap in final tier is GAP_SIZE_MIN (140)', () => {
    const lastTier = GAME_CONFIG.DIFFICULTY_TIERS[GAME_CONFIG.DIFFICULTY_TIERS.length - 1];
    expect(lastTier.gapSize).toBe(GAME_CONFIG.GAP_SIZE_MIN);
  });
});

describe('monetization constants', () => {
  it('COIN_VALUE is 1', () => {
    expect(GAME_CONFIG.COIN_VALUE).toBe(1);
  });

  it('COINS_PER_OBSTACLE is positive', () => {
    expect(GAME_CONFIG.COINS_PER_OBSTACLE).toBeGreaterThan(0);
  });

  it('GEM_PASSIVE_EARN_RATE is 1', () => {
    expect(GAME_CONFIG.GEM_PASSIVE_EARN_RATE).toBe(1);
  });
});
