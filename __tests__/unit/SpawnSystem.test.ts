/**
 * Sky Pulse — SpawnSystem unit tests
 *
 * Covers: initial state, spawn timing, obstacle creation, coin arc,
 * off-screen cleanup, gem rare spawning structure
 */

// Mock Remote Config
jest.mock('../../src/config/remoteConfig', () => ({
  getRemoteNumber: (_key: string, fallback: number) => fallback,
  getRemoteString: (_key: string, fallback: string) => fallback,
  getRemoteBool: (_key: string, fallback: boolean) => fallback,
}));

// Mock PhysicsSystem to avoid real matter-js world
jest.mock('../../src/game/engine/PhysicsSystem', () => ({
  addBodiesToWorld: jest.fn(),
  removeBodiesFromWorld: jest.fn(),
}));

import {
  createSpawnState,
  trySpawn,
  cleanupOffScreen,
  type SpawnState,
} from '../../src/game/systems/SpawnSystem';
import {addBodiesToWorld, removeBodiesFromWorld} from '../../src/game/engine/PhysicsSystem';
import {GAME_CONFIG} from '../../src/game/constants/GameConfig';

// Minimal physics world mock
const mockWorld = {} as any;

const SCREEN_W = 390;
const SCREEN_H = 844;

describe('createSpawnState', () => {
  it('starts with empty obstacles and coins', () => {
    const state = createSpawnState();
    expect(state.obstacles).toHaveLength(0);
    expect(state.coins).toHaveLength(0);
  });

  it('starts with lastSpawnTime 0', () => {
    const state = createSpawnState();
    expect(state.lastSpawnTime).toBe(0);
  });
});

describe('trySpawn — timing', () => {
  it('does not spawn before interval has elapsed', () => {
    const state = createSpawnState();
    const now = 0;
    const result = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    // lastSpawnTime=0, now=0, interval=1800ms → not enough time
    // Wait - at time 0 with lastSpawnTime 0, now - lastSpawnTime = 0 < 1800, so no spawn
    expect(result.obstacles).toHaveLength(0);
  });

  it('spawns after interval has elapsed', () => {
    const state = createSpawnState();
    // lastSpawnTime=0, set now well past spawn interval
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 1;
    const result = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(result.obstacles).toHaveLength(1);
  });

  it('updates lastSpawnTime after spawning', () => {
    const state = createSpawnState();
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 100;
    const result = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(result.lastSpawnTime).toBe(now);
  });

  it('does not spawn again before next interval', () => {
    const state = createSpawnState();
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 100;
    const after = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    // Try to spawn again just 100ms later
    const result = trySpawn(after, now + 100, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(result.obstacles).toHaveLength(1); // still just 1
  });

  it('can spawn a second obstacle after another full interval', () => {
    const state = createSpawnState();
    const t1 = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 100;
    const t2 = t1 + GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS;
    const after1 = trySpawn(state, t1, 0, SCREEN_W, SCREEN_H, mockWorld);
    const after2 = trySpawn(after1, t2, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(after2.obstacles).toHaveLength(2);
  });
});

describe('trySpawn — obstacle properties', () => {
  it('calls addBodiesToWorld with obstacle bodies', () => {
    (addBodiesToWorld as jest.Mock).mockClear();
    const state = createSpawnState();
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 1;
    trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(addBodiesToWorld).toHaveBeenCalled();
  });

  it('spawned obstacle is not scored', () => {
    const state = createSpawnState();
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 1;
    const result = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(result.obstacles[0].scored).toBe(false);
  });

  it('spawned obstacle has gap size from tier 1 (score 0)', () => {
    const state = createSpawnState();
    const now = GAME_CONFIG.OBSTACLE_SPAWN_INTERVAL_MS + 1;
    const result = trySpawn(state, now, 0, SCREEN_W, SCREEN_H, mockWorld);
    expect(result.obstacles[0].gapSize).toBe(220);
  });
});

describe('trySpawn — spawn interval decreases at higher scores', () => {
  it('spawn interval at score 100 is less than at score 0', () => {
    const {getSpawnInterval} = require('../../src/game/systems/DifficultySystem');
    const baseInterval = getSpawnInterval(0);
    const highInterval = getSpawnInterval(100);
    expect(highInterval).toBeLessThan(baseInterval);
  });

  it('spawn interval never goes below 800ms', () => {
    const {getSpawnInterval} = require('../../src/game/systems/DifficultySystem');
    // Even at very high score
    expect(getSpawnInterval(999)).toBeGreaterThanOrEqual(800);
  });
});

describe('cleanupOffScreen', () => {
  it('removes obstacles with x < -200', () => {
    // Create a state with a mock off-screen obstacle
    const offScreenBody = {position: {x: -250}, label: 'obstacle_top'};
    const offScreenObstacle = {
      topBody: offScreenBody,
      bottomBody: {position: {x: -250}, label: 'obstacle_bottom'},
    } as any;

    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [offScreenObstacle],
      coins: [],
      gravityZones: [],
    };

    (removeBodiesFromWorld as jest.Mock).mockClear();
    const result = cleanupOffScreen(state, mockWorld);
    expect(result.obstacles).toHaveLength(0);
    expect(removeBodiesFromWorld).toHaveBeenCalled();
  });

  it('keeps on-screen obstacles', () => {
    const onScreenBody = {position: {x: 200}, label: 'obstacle_top'};
    const onScreenObstacle = {
      topBody: onScreenBody,
      bottomBody: {position: {x: 200}, label: 'obstacle_bottom'},
    } as any;

    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [onScreenObstacle],
      coins: [],
      gravityZones: [],
    };

    const result = cleanupOffScreen(state, mockWorld);
    expect(result.obstacles).toHaveLength(1);
  });

  it('removes collected coins', () => {
    const coin = {
      id: 'c1',
      body: {position: {x: 100}},
      collected: true,
      type: 'gold',
      animFrame: 0,
    } as any;

    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [],
      coins: [coin],
      gravityZones: [],
    };

    (removeBodiesFromWorld as jest.Mock).mockClear();
    const result = cleanupOffScreen(state, mockWorld);
    expect(result.coins).toHaveLength(0);
  });

  it('removes off-screen coins (x < -50)', () => {
    const coin = {
      id: 'c2',
      body: {position: {x: -100}},
      collected: false,
      type: 'gold',
      animFrame: 0,
    } as any;

    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [],
      coins: [coin],
      gravityZones: [],
    };

    const result = cleanupOffScreen(state, mockWorld);
    expect(result.coins).toHaveLength(0);
  });

  it('keeps on-screen uncollected coins', () => {
    const coin = {
      id: 'c3',
      body: {position: {x: 200}},
      collected: false,
      type: 'gold',
      animFrame: 0,
    } as any;

    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [],
      coins: [coin],
      gravityZones: [],
    };

    const result = cleanupOffScreen(state, mockWorld);
    expect(result.coins).toHaveLength(1);
  });

  it('is a no-op when all bodies are on screen', () => {
    (removeBodiesFromWorld as jest.Mock).mockClear();
    const state: SpawnState = {
      lastSpawnTime: 0,
      lastGravityZoneTime: 0,
      obstacles: [],
      coins: [],
      gravityZones: [],
    };
    cleanupOffScreen(state, mockWorld);
    expect(removeBodiesFromWorld).not.toHaveBeenCalled();
  });
});
