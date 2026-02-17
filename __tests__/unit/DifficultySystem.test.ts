/**
 * Sky Pulse — DifficultySystem unit tests
 */

import {getCurrentTier, getCurrentGapSize, getCurrentSpeed} from '../../src/game/systems/DifficultySystem';

// Mock Remote Config — return 0 so fallback logic kicks in
jest.mock('../../src/config/remoteConfig', () => ({
  getRemoteNumber: (_key: string, fallback: number) => fallback,
  getRemoteString: (_key: string, fallback: string) => fallback,
  getRemoteBool: (_key: string, fallback: boolean) => fallback,
}));

describe('DifficultySystem', () => {
  it('returns tier 1 for score 0', () => {
    const tier = getCurrentTier(0);
    expect(tier.minScore).toBe(0);
    expect(tier.gapSize).toBe(220);
    expect(tier.speedMultiplier).toBe(1.0);
  });

  it('returns tier 2 for score 15', () => {
    const tier = getCurrentTier(15);
    expect(tier.minScore).toBe(11);
    expect(tier.gapSize).toBe(200);
  });

  it('returns tier 5 for score 150', () => {
    const tier = getCurrentTier(150);
    expect(tier.gapSize).toBe(140);
  });

  it('getCurrentGapSize uses tier gap size', () => {
    expect(getCurrentGapSize(0)).toBe(220);
    expect(getCurrentGapSize(50)).toBe(180);
    expect(getCurrentGapSize(200)).toBe(140);
  });

  it('getCurrentSpeed caps at max speed', () => {
    const speed = getCurrentSpeed(200);
    expect(speed).toBeLessThanOrEqual(7.0);
  });

  it('speed increases with score', () => {
    const speed1 = getCurrentSpeed(5);
    const speed2 = getCurrentSpeed(50);
    const speed3 = getCurrentSpeed(150);
    expect(speed2).toBeGreaterThan(speed1);
    expect(speed3).toBeGreaterThan(speed2);
  });
});
