/**
 * Sky Pulse — ScoreSystem unit tests
 */

import {
  createScoreState,
  incrementScore,
  addCoins,
  isMilestone,
} from '../../src/game/systems/ScoreSystem';

describe('ScoreSystem', () => {
  it('starts at 0', () => {
    const state = createScoreState(0);
    expect(state.current).toBe(0);
    expect(state.best).toBe(0);
  });

  it('initializes with existing best score', () => {
    const state = createScoreState(42);
    expect(state.best).toBe(42);
  });

  it('increments score by 1', () => {
    let state = createScoreState(0);
    state = incrementScore(state);
    expect(state.current).toBe(1);
  });

  it('updates best when score exceeds it', () => {
    let state = createScoreState(5);
    for (let i = 0; i < 10; i++) {
      state = incrementScore(state);
    }
    expect(state.best).toBe(10);
  });

  it('does not decrease best', () => {
    let state = createScoreState(100);
    state = incrementScore(state);
    expect(state.best).toBe(100);
  });

  it('adds coins correctly', () => {
    let state = createScoreState(0);
    state = addCoins(state, 5);
    expect(state.coinsEarned).toBe(5);
    state = addCoins(state, 3);
    expect(state.coinsEarned).toBe(8);
  });

  it('detects milestones correctly', () => {
    expect(isMilestone(10)).toBe(true);
    expect(isMilestone(25)).toBe(true);
    expect(isMilestone(50)).toBe(true);
    expect(isMilestone(11)).toBe(false);
    expect(isMilestone(0)).toBe(false);
  });

  it('sets milestoneReached on milestone score', () => {
    let state = createScoreState(0);
    // Increment to 10
    for (let i = 0; i < 10; i++) {
      state = incrementScore(state);
    }
    expect(state.milestoneReached).toBe(10);
  });

  it('clears milestoneReached on non-milestone score', () => {
    let state = createScoreState(0);
    for (let i = 0; i < 11; i++) {
      state = incrementScore(state);
    }
    expect(state.milestoneReached).toBeNull();
  });
});
