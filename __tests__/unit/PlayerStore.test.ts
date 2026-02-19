/**
 * Sky Pulse — PlayerStore unit tests
 *
 * Covers: wallet, skins, age gate, lifetime stats, auth state, referral code
 */

import {act} from '@testing-library/react-native';
import {usePlayerStore} from '../../src/store/playerSlice';

const INITIAL_STATE = {
  userId: null,
  displayName: 'Player',
  authState: 'signed_out',
  equippedSkinId: 'default',
  ownedSkinIds: ['default'],
  coins: 0,
  gems: 0,
  totalCoinsEarned: 0,
  totalGemsEarned: 0,
  lifetimeGamesPlayed: 0,
  lifetimeBestScore: 0,
  lifetimeDistance: 0,
  referralCode: null,
  ageVerified: false,
  birthYear: 0,
  isUnderAge: false,
  removeAds: false,
  zenModeUnlocked: false,
  starterPackPurchased: false,
};

beforeEach(() => {
  act(() => {
    usePlayerStore.setState(INITIAL_STATE);
  });
});

// ── Identity ────────────────────────────────────────────────────────────────

describe('identity', () => {
  it('has correct initial state', () => {
    const s = usePlayerStore.getState();
    expect(s.userId).toBeNull();
    expect(s.displayName).toBe('Player');
    expect(s.authState).toBe('signed_out');
    expect(s.referralCode).toBeNull();
  });

  it('setUserId stores the id', () => {
    act(() => usePlayerStore.getState().setUserId('user-123'));
    expect(usePlayerStore.getState().userId).toBe('user-123');
  });

  it('setDisplayName updates name', () => {
    act(() => usePlayerStore.getState().setDisplayName('SkyAce'));
    expect(usePlayerStore.getState().displayName).toBe('SkyAce');
  });

  it('setAuthState transitions correctly', () => {
    act(() => usePlayerStore.getState().setAuthState('anonymous'));
    expect(usePlayerStore.getState().authState).toBe('anonymous');
    act(() => usePlayerStore.getState().setAuthState('google'));
    expect(usePlayerStore.getState().authState).toBe('google');
  });

  it('setReferralCode stores the code', () => {
    act(() => usePlayerStore.getState().setReferralCode('SKY-ABCD'));
    expect(usePlayerStore.getState().referralCode).toBe('SKY-ABCD');
  });
});

// ── Skin management ─────────────────────────────────────────────────────────

describe('skin management', () => {
  it('starts with default skin equipped and owned', () => {
    const s = usePlayerStore.getState();
    expect(s.equippedSkinId).toBe('default');
    expect(s.ownedSkinIds).toEqual(['default']);
  });

  it('equipSkin changes equipped skin', () => {
    act(() => {
      usePlayerStore.getState().unlockSkin('neon');
      usePlayerStore.getState().equipSkin('neon');
    });
    expect(usePlayerStore.getState().equippedSkinId).toBe('neon');
  });

  it('unlockSkin adds new skin to owned list', () => {
    act(() => usePlayerStore.getState().unlockSkin('galaxy'));
    expect(usePlayerStore.getState().ownedSkinIds).toContain('galaxy');
    expect(usePlayerStore.getState().ownedSkinIds).toHaveLength(2);
  });

  it('unlockSkin does not duplicate already owned skins', () => {
    act(() => {
      usePlayerStore.getState().unlockSkin('neon');
      usePlayerStore.getState().unlockSkin('neon');
    });
    const owned = usePlayerStore.getState().ownedSkinIds;
    expect(owned.filter(s => s === 'neon')).toHaveLength(1);
  });
});

// ── Coins ────────────────────────────────────────────────────────────────────

describe('coins', () => {
  it('addCoins increases balance and totalCoinsEarned', () => {
    act(() => usePlayerStore.getState().addCoins(100));
    const s = usePlayerStore.getState();
    expect(s.coins).toBe(100);
    expect(s.totalCoinsEarned).toBe(100);
  });

  it('addCoins accumulates correctly', () => {
    act(() => {
      usePlayerStore.getState().addCoins(50);
      usePlayerStore.getState().addCoins(30);
    });
    expect(usePlayerStore.getState().coins).toBe(80);
    expect(usePlayerStore.getState().totalCoinsEarned).toBe(80);
  });

  it('spendCoins deducts from balance and returns true', () => {
    act(() => usePlayerStore.setState({coins: 200}));
    let result: boolean;
    act(() => {
      result = usePlayerStore.getState().spendCoins(150);
    });
    expect(result!).toBe(true);
    expect(usePlayerStore.getState().coins).toBe(50);
  });

  it('spendCoins returns false and does not deduct when insufficient', () => {
    act(() => usePlayerStore.setState({coins: 10}));
    let result: boolean;
    act(() => {
      result = usePlayerStore.getState().spendCoins(100);
    });
    expect(result!).toBe(false);
    expect(usePlayerStore.getState().coins).toBe(10);
  });

  it('spendCoins allows exact balance spend', () => {
    act(() => usePlayerStore.setState({coins: 50}));
    let result: boolean;
    act(() => {
      result = usePlayerStore.getState().spendCoins(50);
    });
    expect(result!).toBe(true);
    expect(usePlayerStore.getState().coins).toBe(0);
  });
});

// ── Gems ─────────────────────────────────────────────────────────────────────

describe('gems', () => {
  it('addGems increases balance and totalGemsEarned', () => {
    act(() => usePlayerStore.getState().addGems(10));
    const s = usePlayerStore.getState();
    expect(s.gems).toBe(10);
    expect(s.totalGemsEarned).toBe(10);
  });

  it('spendGems deducts and returns true', () => {
    act(() => usePlayerStore.setState({gems: 20}));
    let result: boolean;
    act(() => {
      result = usePlayerStore.getState().spendGems(5);
    });
    expect(result!).toBe(true);
    expect(usePlayerStore.getState().gems).toBe(15);
  });

  it('spendGems returns false when insufficient', () => {
    act(() => usePlayerStore.setState({gems: 3}));
    let result: boolean;
    act(() => {
      result = usePlayerStore.getState().spendGems(10);
    });
    expect(result!).toBe(false);
    expect(usePlayerStore.getState().gems).toBe(3);
  });
});

// ── Age gate ─────────────────────────────────────────────────────────────────

describe('age gate', () => {
  it('setBirthYear marks ageVerified and computes isUnderAge for minor', () => {
    const currentYear = new Date().getFullYear();
    act(() => usePlayerStore.getState().setBirthYear(currentYear - 10));
    const s = usePlayerStore.getState();
    expect(s.ageVerified).toBe(true);
    expect(s.isUnderAge).toBe(true);
    expect(s.birthYear).toBe(currentYear - 10);
  });

  it('setBirthYear marks isUnderAge false for adult (age 18)', () => {
    const currentYear = new Date().getFullYear();
    act(() => usePlayerStore.getState().setBirthYear(currentYear - 18));
    expect(usePlayerStore.getState().isUnderAge).toBe(false);
  });

  it('setBirthYear marks isUnderAge false for exactly age 13', () => {
    const currentYear = new Date().getFullYear();
    act(() => usePlayerStore.getState().setBirthYear(currentYear - 13));
    expect(usePlayerStore.getState().isUnderAge).toBe(false);
  });

  it('setBirthYear marks isUnderAge true for age 12', () => {
    const currentYear = new Date().getFullYear();
    act(() => usePlayerStore.getState().setBirthYear(currentYear - 12));
    expect(usePlayerStore.getState().isUnderAge).toBe(true);
  });
});

// ── IAP flags ────────────────────────────────────────────────────────────────

describe('IAP flags', () => {
  it('setRemoveAds toggles flag', () => {
    act(() => usePlayerStore.getState().setRemoveAds(true));
    expect(usePlayerStore.getState().removeAds).toBe(true);
    act(() => usePlayerStore.getState().setRemoveAds(false));
    expect(usePlayerStore.getState().removeAds).toBe(false);
  });

  it('setZenMode toggles flag', () => {
    act(() => usePlayerStore.getState().setZenMode(true));
    expect(usePlayerStore.getState().zenModeUnlocked).toBe(true);
  });
});

// ── Lifetime stats ───────────────────────────────────────────────────────────

describe('lifetime stats', () => {
  it('updateLifetimeStats increments games and updates best score', () => {
    act(() => usePlayerStore.getState().updateLifetimeStats(42, 10, 2));
    const s = usePlayerStore.getState();
    expect(s.lifetimeGamesPlayed).toBe(1);
    expect(s.lifetimeBestScore).toBe(42);
    expect(s.coins).toBe(10);
    expect(s.gems).toBe(2);
  });

  it('updateLifetimeStats does not lower best score', () => {
    act(() => usePlayerStore.setState({lifetimeBestScore: 100}));
    act(() => usePlayerStore.getState().updateLifetimeStats(50, 0, 0));
    expect(usePlayerStore.getState().lifetimeBestScore).toBe(100);
  });

  it('updateLifetimeStats accumulates coins and gems across runs', () => {
    act(() => {
      usePlayerStore.getState().updateLifetimeStats(10, 5, 1);
      usePlayerStore.getState().updateLifetimeStats(20, 8, 2);
    });
    const s = usePlayerStore.getState();
    expect(s.totalCoinsEarned).toBe(13);
    expect(s.totalGemsEarned).toBe(3);
    expect(s.lifetimeGamesPlayed).toBe(2);
  });
});
