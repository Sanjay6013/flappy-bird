/**
 * Sky Pulse — Ability System
 * 5 player abilities that modify gameplay.
 */

export type AbilityType = 'shield' | 'slow_mo' | 'double_jump' | 'score_booster' | 'coin_magnet';

export interface AbilityDefinition {
  type: AbilityType;
  name: string;
  description: string;
  unlockCost: number;
  currencyType: 'coins' | 'gems';
  durationMs: number; // 0 for passive/permanent per run
  icon: string;
}

export const ABILITIES: AbilityDefinition[] = [
  {
    type: 'shield',
    name: 'Shield',
    description: '1 free hit per game',
    unlockCost: 500,
    currencyType: 'coins',
    durationMs: 0, // Passive — one-time use per run
    icon: 'shield',
  },
  {
    type: 'slow_mo',
    name: 'Slow-Mo',
    description: '3 seconds at 50% speed',
    unlockCost: 800,
    currencyType: 'coins',
    durationMs: 3000,
    icon: 'clock',
  },
  {
    type: 'double_jump',
    name: 'Double Jump',
    description: 'Extra powerful flap',
    unlockCost: 1000,
    currencyType: 'coins',
    durationMs: 0, // Passive — modifies flap
    icon: 'arrow-up',
  },
  {
    type: 'score_booster',
    name: 'Score Booster',
    description: '+50% score multiplier',
    unlockCost: 1200,
    currencyType: 'coins',
    durationMs: 0, // Passive — entire run
    icon: 'star',
  },
  {
    type: 'coin_magnet',
    name: 'Coin Magnet',
    description: 'Attract nearby coins',
    unlockCost: 600,
    currencyType: 'coins',
    durationMs: 0, // Passive — entire run
    icon: 'magnet',
  },
];

export interface AbilityState {
  activeAbility: AbilityType | null;
  shieldActive: boolean;
  slowMoActive: boolean;
  slowMoEndTime: number;
  scoreMultiplier: number;
  coinMagnetRadius: number;
  doubleJumpAvailable: boolean;
}

export function createAbilityState(equippedAbility: AbilityType | null): AbilityState {
  return {
    activeAbility: equippedAbility,
    shieldActive: equippedAbility === 'shield',
    slowMoActive: false,
    slowMoEndTime: 0,
    scoreMultiplier: equippedAbility === 'score_booster' ? 1.5 : 1.0,
    coinMagnetRadius: equippedAbility === 'coin_magnet' ? 80 : 0,
    doubleJumpAvailable: equippedAbility === 'double_jump',
  };
}

export function activateSlowMo(state: AbilityState, now: number): AbilityState {
  if (state.activeAbility !== 'slow_mo' || state.slowMoActive) return state;
  return {
    ...state,
    slowMoActive: true,
    slowMoEndTime: now + 3000,
  };
}

export function tickAbilities(state: AbilityState, now: number): AbilityState {
  if (state.slowMoActive && now >= state.slowMoEndTime) {
    return {...state, slowMoActive: false};
  }
  return state;
}

export function useShield(state: AbilityState): AbilityState {
  if (!state.shieldActive) return state;
  return {...state, shieldActive: false};
}

export function getTimeScale(state: AbilityState): number {
  return state.slowMoActive ? 0.5 : 1.0;
}

export function getFlapMultiplier(state: AbilityState): number {
  return state.doubleJumpAvailable ? 1.3 : 1.0;
}

/**
 * Apply coin magnet: move coins toward player if within radius.
 */
export function applyCoinMagnet(
  playerX: number,
  playerY: number,
  coinX: number,
  coinY: number,
  radius: number,
  strength: number = 2,
): {x: number; y: number} | null {
  if (radius <= 0) return null;
  const dx = playerX - coinX;
  const dy = playerY - coinY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > radius || dist < 1) return null;

  const factor = strength / dist;
  return {
    x: coinX + dx * factor,
    y: coinY + dy * factor,
  };
}

export function getAbilityByType(type: AbilityType): AbilityDefinition {
  return ABILITIES.find(a => a.type === type)!;
}
