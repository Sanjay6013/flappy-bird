/**
 * Sky Pulse — GameStore unit tests
 */

import {useGameStore} from '../../src/store/gameSlice';
import {act} from '@testing-library/react-native';

describe('GameStore', () => {
  beforeEach(() => {
    // Reset store before each test
    act(() => {
      useGameStore.setState({
        phase: 'idle',
        score: 0,
        bestScore: 0,
        coinsThisRun: 0,
        gemsThisRun: 0,
        totalGamesPlayed: 0,
        usedContinue: false,
        continuesLeft: 1,
        showContinueOffer: false,
      });
    });
  });

  it('starts in idle phase', () => {
    const {phase} = useGameStore.getState();
    expect(phase).toBe('idle');
  });

  it('increments score', () => {
    act(() => {
      useGameStore.getState().incrementScore();
      useGameStore.getState().incrementScore();
      useGameStore.getState().incrementScore();
    });
    expect(useGameStore.getState().score).toBe(3);
  });

  it('updates best score when score exceeds it', () => {
    act(() => {
      useGameStore.setState({bestScore: 5});
      for (let i = 0; i < 10; i++) {
        useGameStore.getState().incrementScore();
      }
    });
    expect(useGameStore.getState().bestScore).toBe(10);
  });

  it('does not decrease best score', () => {
    act(() => {
      useGameStore.setState({bestScore: 100, score: 0});
      useGameStore.getState().incrementScore();
    });
    expect(useGameStore.getState().bestScore).toBe(100);
  });

  it('adds coins', () => {
    act(() => {
      useGameStore.getState().addCoins(10);
      useGameStore.getState().addCoins(5);
    });
    expect(useGameStore.getState().coinsThisRun).toBe(15);
  });

  it('onGameOver transitions to dying phase', () => {
    act(() => {
      useGameStore.getState().onGameOver();
    });
    expect(useGameStore.getState().phase).toBe('dying');
  });

  it('shows continue offer when continuesLeft > 0', () => {
    act(() => {
      useGameStore.setState({continuesLeft: 1});
      useGameStore.getState().onGameOver();
    });
    expect(useGameStore.getState().showContinueOffer).toBe(true);
  });

  it('does not show continue offer when already used', () => {
    act(() => {
      useGameStore.setState({usedContinue: true, continuesLeft: 0});
      useGameStore.getState().onGameOver();
    });
    expect(useGameStore.getState().showContinueOffer).toBe(false);
  });

  it('resets run state on resetRun', () => {
    act(() => {
      useGameStore.setState({score: 50, coinsThisRun: 30, gemsThisRun: 5});
      useGameStore.getState().resetRun();
    });
    const state = useGameStore.getState();
    expect(state.score).toBe(0);
    expect(state.coinsThisRun).toBe(0);
    expect(state.phase).toBe('idle');
  });
});
