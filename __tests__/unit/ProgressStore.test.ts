/**
 * Sky Pulse — ProgressStore unit tests
 *
 * Covers: achievements, season pass, daily challenge, ghost run, death clip buffer
 */

import {act} from '@testing-library/react-native';
import {useProgressStore, type Achievement, type DailyChallenge} from '../../src/store/progressSlice';

const makeAchievement = (id: string, unlocked = false): Achievement => ({
  id,
  title: `Achievement ${id}`,
  description: 'Do the thing',
  iconKey: 'icon_star',
  unlocked,
  rewardCoins: 100,
  rewardGems: 5,
});

const makeChallenge = (target = 10, current = 0): DailyChallenge => ({
  date: '2026-02-18',
  objective: 'Score 10 points',
  target,
  current,
  completed: false,
  rewardCoins: 200,
  rewardGems: 10,
});

beforeEach(() => {
  act(() => {
    useProgressStore.setState({
      achievements: [],
      seasonPass: null,
      dailyChallenge: null,
      ghostRunData: null,
      deathClipBuffer: [],
    });
  });
});

// ── Achievements ─────────────────────────────────────────────────────────────

describe('achievements', () => {
  it('starts with empty achievements list', () => {
    expect(useProgressStore.getState().achievements).toEqual([]);
  });

  it('unlockAchievement sets unlocked=true and records timestamp', () => {
    act(() => {
      useProgressStore.setState({achievements: [makeAchievement('first_flight')]});
      useProgressStore.getState().unlockAchievement('first_flight');
    });
    const ach = useProgressStore.getState().achievements[0];
    expect(ach.unlocked).toBe(true);
    expect(ach.unlockedAt).toBeDefined();
    expect(ach.unlockedAt).toBeGreaterThan(0);
  });

  it('unlockAchievement does not re-unlock already unlocked achievement', () => {
    const initial = {...makeAchievement('first_flight', true), unlockedAt: 1000};
    act(() => {
      useProgressStore.setState({achievements: [initial]});
      useProgressStore.getState().unlockAchievement('first_flight');
    });
    const ach = useProgressStore.getState().achievements[0];
    expect(ach.unlockedAt).toBe(1000); // unchanged
  });

  it('unlockAchievement for unknown id does not crash', () => {
    act(() => {
      useProgressStore.setState({achievements: [makeAchievement('first_flight')]});
      useProgressStore.getState().unlockAchievement('nonexistent');
    });
    expect(useProgressStore.getState().achievements[0].unlocked).toBe(false);
  });

  it('handles multiple achievements independently', () => {
    act(() => {
      useProgressStore.setState({
        achievements: [makeAchievement('ach_1'), makeAchievement('ach_2')],
      });
      useProgressStore.getState().unlockAchievement('ach_1');
    });
    const achs = useProgressStore.getState().achievements;
    expect(achs.find(a => a.id === 'ach_1')!.unlocked).toBe(true);
    expect(achs.find(a => a.id === 'ach_2')!.unlocked).toBe(false);
  });
});

// ── Season Pass ──────────────────────────────────────────────────────────────

describe('season pass', () => {
  it('starts with null season pass', () => {
    expect(useProgressStore.getState().seasonPass).toBeNull();
  });

  it('updateSeasonPass stores data', () => {
    const data = {
      seasonId: 'season_2',
      isPremium: true,
      level: 5,
      xp: 450,
      xpToNextLevel: 500,
    };
    act(() => useProgressStore.getState().updateSeasonPass(data));
    expect(useProgressStore.getState().seasonPass).toEqual(data);
  });

  it('updateSeasonPass overwrites previous data', () => {
    const first = {seasonId: 'season_1', isPremium: false, level: 1, xp: 0, xpToNextLevel: 100};
    const second = {seasonId: 'season_1', isPremium: true, level: 2, xp: 50, xpToNextLevel: 100};
    act(() => {
      useProgressStore.getState().updateSeasonPass(first);
      useProgressStore.getState().updateSeasonPass(second);
    });
    expect(useProgressStore.getState().seasonPass).toEqual(second);
  });
});

// ── Daily Challenge ───────────────────────────────────────────────────────────

describe('daily challenge', () => {
  it('starts with null daily challenge', () => {
    expect(useProgressStore.getState().dailyChallenge).toBeNull();
  });

  it('setDailyChallenge stores challenge', () => {
    const challenge = makeChallenge(10, 0);
    act(() => useProgressStore.getState().setDailyChallenge(challenge));
    expect(useProgressStore.getState().dailyChallenge).toEqual(challenge);
  });

  it('updateDailyChallengeProgress increments current', () => {
    act(() => {
      useProgressStore.getState().setDailyChallenge(makeChallenge(10, 0));
      useProgressStore.getState().updateDailyChallengeProgress(3);
    });
    expect(useProgressStore.getState().dailyChallenge!.current).toBe(3);
    expect(useProgressStore.getState().dailyChallenge!.completed).toBe(false);
  });

  it('updateDailyChallengeProgress marks completed when target reached', () => {
    act(() => {
      useProgressStore.getState().setDailyChallenge(makeChallenge(10, 0));
      useProgressStore.getState().updateDailyChallengeProgress(10);
    });
    expect(useProgressStore.getState().dailyChallenge!.completed).toBe(true);
    expect(useProgressStore.getState().dailyChallenge!.current).toBe(10);
  });

  it('updateDailyChallengeProgress caps current at target', () => {
    act(() => {
      useProgressStore.getState().setDailyChallenge(makeChallenge(10, 0));
      useProgressStore.getState().updateDailyChallengeProgress(50);
    });
    expect(useProgressStore.getState().dailyChallenge!.current).toBe(10);
    expect(useProgressStore.getState().dailyChallenge!.completed).toBe(true);
  });

  it('updateDailyChallengeProgress is no-op when challenge is null', () => {
    act(() => useProgressStore.getState().updateDailyChallengeProgress(5));
    expect(useProgressStore.getState().dailyChallenge).toBeNull();
  });

  it('multiple progress updates accumulate', () => {
    act(() => {
      useProgressStore.getState().setDailyChallenge(makeChallenge(10, 0));
      useProgressStore.getState().updateDailyChallengeProgress(4);
      useProgressStore.getState().updateDailyChallengeProgress(4);
    });
    expect(useProgressStore.getState().dailyChallenge!.current).toBe(8);
    expect(useProgressStore.getState().dailyChallenge!.completed).toBe(false);
  });
});

// ── Ghost Run ─────────────────────────────────────────────────────────────────

describe('ghost run', () => {
  it('starts with null ghost run data', () => {
    expect(useProgressStore.getState().ghostRunData).toBeNull();
  });

  it('saveGhostRun stores run data', () => {
    const data = {
      score: 42,
      frames: [{x: 100, y: 200, angle: 0, timestamp: 1000}],
      capturedAt: Date.now(),
    };
    act(() => useProgressStore.getState().saveGhostRun(data));
    expect(useProgressStore.getState().ghostRunData).toEqual(data);
  });

  it('saveGhostRun overwrites previous ghost run (only best run stored)', () => {
    const first = {score: 20, frames: [], capturedAt: 1000};
    const second = {score: 50, frames: [], capturedAt: 2000};
    act(() => {
      useProgressStore.getState().saveGhostRun(first);
      useProgressStore.getState().saveGhostRun(second);
    });
    expect(useProgressStore.getState().ghostRunData!.score).toBe(50);
  });
});

// ── Death Clip Buffer ─────────────────────────────────────────────────────────

describe('death clip buffer', () => {
  it('starts with empty buffer', () => {
    expect(useProgressStore.getState().deathClipBuffer).toHaveLength(0);
  });

  it('pushDeathFrame adds a frame', () => {
    const frame = {
      birdX: 100, birdY: 200, birdAngle: 0.1,
      obstaclePositions: [], timestamp: Date.now(),
    };
    act(() => useProgressStore.getState().pushDeathFrame(frame));
    expect(useProgressStore.getState().deathClipBuffer).toHaveLength(1);
    expect(useProgressStore.getState().deathClipBuffer[0]).toEqual(frame);
  });

  it('pushDeathFrame caps buffer at 300 frames (5s @ 60fps)', () => {
    const frame = {birdX: 0, birdY: 0, birdAngle: 0, obstaclePositions: [], timestamp: 0};
    act(() => {
      for (let i = 0; i < 310; i++) {
        useProgressStore.getState().pushDeathFrame({...frame, timestamp: i});
      }
    });
    expect(useProgressStore.getState().deathClipBuffer).toHaveLength(300);
  });

  it('ring buffer keeps the most recent frames', () => {
    const frame = {birdX: 0, birdY: 0, birdAngle: 0, obstaclePositions: [], timestamp: 0};
    act(() => {
      for (let i = 0; i < 305; i++) {
        useProgressStore.getState().pushDeathFrame({...frame, timestamp: i});
      }
    });
    const buf = useProgressStore.getState().deathClipBuffer;
    // First frame should be frame #5 (timestamp=5), last should be frame #304
    expect(buf[0].timestamp).toBe(5);
    expect(buf[buf.length - 1].timestamp).toBe(304);
  });

  it('clearDeathClip empties the buffer', () => {
    const frame = {birdX: 0, birdY: 0, birdAngle: 0, obstaclePositions: [], timestamp: 0};
    act(() => {
      useProgressStore.getState().pushDeathFrame(frame);
      useProgressStore.getState().pushDeathFrame(frame);
      useProgressStore.getState().clearDeathClip();
    });
    expect(useProgressStore.getState().deathClipBuffer).toHaveLength(0);
  });
});
