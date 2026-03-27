/**
 * Sky Pulse — Ghost Run Service
 *
 * Handles recording and replaying ghost runs for competitive gameplay.
 */

import {StorageService} from './StorageService';

export interface GhostFrame {
  x: number;
  y: number;
  angle: number;
  timestamp: number;
}

export interface GhostRun {
  score: number;
  skinId: string;
  frames: GhostFrame[];
  recordedAt: number;
}

const MAX_GHOST_FRAMES = 3600; // 60 seconds at 60fps
const GHOST_STORAGE_KEY = '@sky_pulse:ghost_run';

export const GhostService = {
  /**
   * Create an empty ghost run
   */
  createEmptyGhost(): GhostRun {
    return {
      score: 0,
      skinId: 'default',
      frames: [],
      recordedAt: Date.now(),
    };
  },

  /**
   * Record a new ghost frame
   */
  recordFrame(ghost: GhostRun, x: number, y: number, angle: number): GhostRun {
    // Limit frame buffer to prevent memory issues
    if (ghost.frames.length >= MAX_GHOST_FRAMES) {
      // Keep every 2nd frame to extend recording time
      const newFrames = ghost.frames.filter((_, i) => i % 2 === 0);
      return {
        ...ghost,
        frames: [...newFrames, {x, y, angle, timestamp: Date.now()}],
      };
    }

    return {
      ...ghost,
      frames: [...ghost.frames, {x, y, angle, timestamp: Date.now()}],
    };
  },

  /**
   * Save ghost run to storage
   */
  async saveGhost(ghost: GhostRun): Promise<void> {
    try {
      await StorageService.setItem(GHOST_STORAGE_KEY, JSON.stringify(ghost));
    } catch (error) {
      console.error('[GhostService] Failed to save ghost:', error);
    }
  },

  /**
   * Load ghost run from storage
   */
  async loadGhost(): Promise<GhostRun | null> {
    try {
      const data = await StorageService.getItem(GHOST_STORAGE_KEY);
      if (data) {
        return JSON.parse(data) as GhostRun;
      }
    } catch (error) {
      console.error('[GhostService] Failed to load ghost:', error);
    }
    return null;
  },

  /**
   * Clear saved ghost
   */
  async clearGhost(): Promise<void> {
    try {
      await StorageService.removeItem(GHOST_STORAGE_KEY);
    } catch (error) {
      console.error('[GhostService] Failed to clear ghost:', error);
    }
  },

  /**
   * Get interpolated ghost position for a given time
   */
  getGhostPositionAtTime(
    ghost: GhostRun,
    currentTime: number,
  ): {x: number; y: number; angle: number} | null {
    if (ghost.frames.length === 0) return null;

    const startTime = ghost.frames[0].timestamp;
    const elapsed = currentTime - startTime;

    // Find the two frames to interpolate between
    let prevFrame = ghost.frames[0];
    let nextFrame = ghost.frames[ghost.frames.length - 1];

    for (let i = 0; i < ghost.frames.length - 1; i++) {
      const frame = ghost.frames[i];
      const next = ghost.frames[i + 1];

      if (frame.timestamp <= elapsed && elapsed <= next.timestamp) {
        prevFrame = frame;
        nextFrame = next;
        break;
      }
    }

    // If we've passed all frames, return the last position
    if (elapsed >= nextFrame.timestamp) {
      return {
        x: nextFrame.x,
        y: nextFrame.y,
        angle: nextFrame.angle,
      };
    }

    // Interpolate between frames
    const totalDuration = nextFrame.timestamp - prevFrame.timestamp;
    const progress = totalDuration > 0 ? (elapsed - prevFrame.timestamp) / totalDuration : 0;

    return {
      x: prevFrame.x + (nextFrame.x - prevFrame.x) * progress,
      y: prevFrame.y + (nextFrame.y - prevFrame.y) * progress,
      angle: prevFrame.angle + (nextFrame.angle - prevFrame.angle) * progress,
    };
  },

  /**
   * Check if a ghost exists and is valid for replay
   */
  async hasValidGhost(): Promise<boolean> {
    const ghost = await this.loadGhost();
    return ghost !== null && ghost.frames.length > 0 && ghost.score > 0;
  },

  /**
   * Get ghost score for display
   */
  async getGhostScore(): Promise<number> {
    const ghost = await this.loadGhost();
    return ghost?.score ?? 0;
  },
};
