/**
 * Sky Pulse — InputSystem unit tests
 *
 * Pure JS — no native mocks needed.
 * Covers: registration, enable/disable, flap, pause, cleanup
 */

import {
  registerInputHandler,
  setInputEnabled,
  handleTap,
  handlePauseButton,
  cleanupInput,
} from '../../src/game/engine/InputSystem';

// Reset module state before each test by calling cleanup
beforeEach(() => {
  cleanupInput();
});

describe('handleTap', () => {
  it('calls onFlap when handler is registered and input is enabled', () => {
    const onFlap = jest.fn();
    registerInputHandler({onFlap, onPause: jest.fn()});
    setInputEnabled(true);

    handleTap();

    expect(onFlap).toHaveBeenCalledTimes(1);
  });

  it('does not call onFlap when input is disabled', () => {
    const onFlap = jest.fn();
    registerInputHandler({onFlap, onPause: jest.fn()});
    setInputEnabled(false);

    handleTap();

    expect(onFlap).not.toHaveBeenCalled();
  });

  it('does not call onFlap when no handler is registered', () => {
    setInputEnabled(true);
    // No handler registered — should not throw
    expect(() => handleTap()).not.toThrow();
  });

  it('calls onFlap multiple times on multiple taps', () => {
    const onFlap = jest.fn();
    registerInputHandler({onFlap, onPause: jest.fn()});
    setInputEnabled(true);

    handleTap();
    handleTap();
    handleTap();

    expect(onFlap).toHaveBeenCalledTimes(3);
  });

  it('does not call onFlap after cleanupInput', () => {
    const onFlap = jest.fn();
    registerInputHandler({onFlap, onPause: jest.fn()});
    setInputEnabled(true);
    cleanupInput();

    handleTap();

    expect(onFlap).not.toHaveBeenCalled();
  });
});

describe('handlePauseButton', () => {
  it('calls onPause when handler is registered', () => {
    const onPause = jest.fn();
    registerInputHandler({onFlap: jest.fn(), onPause});

    handlePauseButton();

    expect(onPause).toHaveBeenCalledTimes(1);
  });

  it('does not throw when no handler registered', () => {
    expect(() => handlePauseButton()).not.toThrow();
  });

  it('calls onPause regardless of input enabled state', () => {
    const onPause = jest.fn();
    registerInputHandler({onFlap: jest.fn(), onPause});
    setInputEnabled(false); // disabled for taps, but pause should still work

    handlePauseButton();

    expect(onPause).toHaveBeenCalledTimes(1);
  });

  it('does not call onPause after cleanupInput', () => {
    const onPause = jest.fn();
    registerInputHandler({onFlap: jest.fn(), onPause});
    cleanupInput();

    handlePauseButton();

    expect(onPause).not.toHaveBeenCalled();
  });
});

describe('setInputEnabled', () => {
  it('toggling enabled state controls flap dispatch', () => {
    const onFlap = jest.fn();
    registerInputHandler({onFlap, onPause: jest.fn()});

    setInputEnabled(true);
    handleTap();
    expect(onFlap).toHaveBeenCalledTimes(1);

    setInputEnabled(false);
    handleTap();
    expect(onFlap).toHaveBeenCalledTimes(1); // still 1, not called again

    setInputEnabled(true);
    handleTap();
    expect(onFlap).toHaveBeenCalledTimes(2);
  });
});

describe('registerInputHandler', () => {
  it('replaces previous handler when registered again', () => {
    const firstFlap = jest.fn();
    const secondFlap = jest.fn();

    registerInputHandler({onFlap: firstFlap, onPause: jest.fn()});
    registerInputHandler({onFlap: secondFlap, onPause: jest.fn()});
    setInputEnabled(true);

    handleTap();

    expect(firstFlap).not.toHaveBeenCalled();
    expect(secondFlap).toHaveBeenCalledTimes(1);
  });
});

describe('cleanupInput', () => {
  it('disables input and removes handler', () => {
    const onFlap = jest.fn();
    const onPause = jest.fn();
    registerInputHandler({onFlap, onPause});
    setInputEnabled(true);
    cleanupInput();

    handleTap();
    handlePauseButton();

    expect(onFlap).not.toHaveBeenCalled();
    expect(onPause).not.toHaveBeenCalled();
  });

  it('can be called multiple times without error', () => {
    expect(() => {
      cleanupInput();
      cleanupInput();
    }).not.toThrow();
  });
});
