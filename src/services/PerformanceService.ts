/**
 * Sky Pulse — Performance Service
 *
 * Handles frame rate throttling, performance monitoring, and optimization.
 * Integrates with Firebase Performance Monitoring for production traces.
 */

import {isLowEndDevice} from '@/utils/deviceInfo';
import perf, {type FirebasePerformanceTypes} from '@react-native-firebase/perf';

export interface PerformanceConfig {
  targetFPS: number;
  frameSkipEnabled: boolean;
  physicsSubsteps: number;
}

const DEFAULT_CONFIG: PerformanceConfig = {
  targetFPS: 60,
  frameSkipEnabled: true,
  physicsSubsteps: 1,
};

const LOW_END_CONFIG: PerformanceConfig = {
  targetFPS: 30,
  frameSkipEnabled: false,
  physicsSubsteps: 1,
};

class PerformanceServiceImpl {
  private config: PerformanceConfig = DEFAULT_CONFIG;
  private isInitialized = false;
  private frameCount = 0;
  private lastFPSCheck = 0;
  private currentFPS = 60;
  private frameTimeHistory: number[] = [];
  private maxHistorySize = 60;
  private activeTraces: Map<string, FirebasePerformanceTypes.Trace> = new Map();
  private coldLaunchStart = Date.now();
  private slowFrameCount = 0;
  private totalFrameCount = 0;

  /**
   * Initialize performance settings based on device capability
   */
  async init(): Promise<void> {
    if (this.isInitialized) return;

    const lowEnd = await isLowEndDevice();
    this.config = lowEnd ? LOW_END_CONFIG : DEFAULT_CONFIG;
    this.isInitialized = true;

    // Track cold launch time
    const launchTime = Date.now() - this.coldLaunchStart;
    this.logMetric('cold_launch_ms', launchTime);

    console.log(`[Performance] Initialized with ${this.config.targetFPS} FPS target`);
  }

  /**
   * Get current performance config
   */
  getConfig(): PerformanceConfig {
    return {...this.config};
  }

  /**
   * Get current FPS
   */
  getCurrentFPS(): number {
    return this.currentFPS;
  }

  /**
   * Should skip this frame (for throttling)
   */
  shouldSkipFrame(): boolean {
    if (!this.config.frameSkipEnabled) return false;

    // At 60fps, skip every other frame to get 30fps
    // At 30fps, don't skip
    if (this.config.targetFPS === 60 && this.currentFPS < 50) {
      return this.frameCount % 2 === 0;
    }

    return false;
  }

  /**
   * Update FPS counter - call once per frame
   */
  updateFPS(deltaTime: number): void {
    this.frameCount++;

    // Add to history
    this.frameTimeHistory.push(deltaTime);
    if (this.frameTimeHistory.length > this.maxHistorySize) {
      this.frameTimeHistory.shift();
    }

    // Calculate FPS every 500ms
    const now = Date.now();
    if (now - this.lastFPSCheck > 500) {
      const avgFrameTime =
        this.frameTimeHistory.reduce((a, b) => a + b, 0) / this.frameTimeHistory.length;
      this.currentFPS = Math.round(1000 / avgFrameTime);
      this.lastFPSCheck = now;
      this.frameTimeHistory = [];
    }
  }

  /**
   * Get delta time capped for physics stability
   */
  getCappedDeltaTime(deltaTime: number): number {
    // Cap at 2x normal frame time to prevent physics explosions
    const maxDelta = 2000 / this.config.targetFPS;
    return Math.min(deltaTime, maxDelta);
  }

  /**
   * Calculate interpolation alpha for smooth rendering
   */
  getInterpolationAlpha(currentFPS: number): number {
    // If running faster than target, interpolate more smoothly
    if (currentFPS > this.config.targetFPS) {
      return 1;
    }

    // If running slower, interpolate between frames
    return currentFPS / this.config.targetFPS;
  }

  /**
   * Get recommended spawn interval based on performance
   */
  getRecommendedSpawnInterval(baseInterval: number): number {
    // Increase spawn interval on low-end devices
    if (this.config.targetFPS === 30) {
      return baseInterval * 1.2;
    }
    return baseInterval;
  }

  /**
   * Get recommended physics substeps
   */
  getPhysicsSubsteps(): number {
    return this.config.physicsSubsteps;
  }

  /**
   * Check if device is in low power mode
   */
  isLowPowerMode(): boolean {
    // Could check system battery saver mode
    return this.config.targetFPS === 30;
  }

  /**
   * Dynamically adjust quality based on performance
   */
  adaptPerformance(averageDeltaTime: number): void {
    const currentFPS = 1000 / averageDeltaTime;

    // If consistently below 25fps, reduce quality
    if (currentFPS < 25 && this.config.targetFPS > 30) {
      console.log('[Performance] Reducing quality due to low FPS');
      this.config = {
        ...this.config,
        targetFPS: 30,
        frameSkipEnabled: false,
      };
    }
  }

  /**
   * Start a Firebase Performance trace
   */
  async startTrace(name: string): Promise<void> {
    try {
      const trace = await perf().startTrace(name);
      this.activeTraces.set(name, trace);
    } catch (err) {
      console.warn(`[Performance] Failed to start trace ${name}:`, err);
    }
  }

  /**
   * Stop a Firebase Performance trace
   */
  async stopTrace(name: string, metrics?: Record<string, number>): Promise<void> {
    const trace = this.activeTraces.get(name);
    if (!trace) return;
    try {
      if (metrics) {
        for (const [key, value] of Object.entries(metrics)) {
          trace.putMetric(key, value);
        }
      }
      await trace.stop();
      this.activeTraces.delete(name);
    } catch (err) {
      console.warn(`[Performance] Failed to stop trace ${name}:`, err);
    }
  }

  /**
   * Log a single metric to Firebase Performance
   */
  async logMetric(name: string, value: number): Promise<void> {
    try {
      const trace = await perf().startTrace(name);
      trace.putMetric('value', value);
      await trace.stop();
    } catch (err) {
      console.warn(`[Performance] Failed to log metric ${name}:`, err);
    }
  }

  /**
   * Get slow frame ratio for diagnostics
   */
  getSlowFrameRatio(): number {
    if (this.totalFrameCount === 0) return 0;
    return this.slowFrameCount / this.totalFrameCount;
  }

  /**
   * Reset performance stats
   */
  reset(): void {
    this.frameCount = 0;
    this.currentFPS = 60;
    this.frameTimeHistory = [];
    this.lastFPSCheck = 0;
    this.slowFrameCount = 0;
    this.totalFrameCount = 0;
  }
}

export const PerformanceService = new PerformanceServiceImpl();
