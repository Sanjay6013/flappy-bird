/**
 * Sky Pulse — Input System
 *
 * Handles tap/gesture input and maps to game actions.
 */

export type GameInputEvent = 'flap' | 'pause' | 'resume';

export interface InputHandler {
  onFlap: () => void;
  onPause: () => void;
}

let _handler: InputHandler | null = null;
let _enabled = false;

export function registerInputHandler(handler: InputHandler): void {
  _handler = handler;
}

export function setInputEnabled(enabled: boolean): void {
  _enabled = enabled;
}

export function handleTap(): void {
  if (!_enabled || !_handler) return;
  _handler.onFlap();
}

export function handlePauseButton(): void {
  if (!_handler) return;
  _handler.onPause();
}

export function cleanupInput(): void {
  _handler = null;
  _enabled = false;
}
