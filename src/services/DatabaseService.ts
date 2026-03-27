/**
 * Sky Pulse — Database Service
 * SQLite storage for achievements and game session history.
 */
import SQLite, {type SQLiteDatabase} from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let db: SQLiteDatabase | null = null;

const DB_NAME = 'skypulse.db';

export const DatabaseService = {
  async init(): Promise<void> {
    try {
      db = await SQLite.openDatabase({name: DB_NAME, location: 'default'});

      await db.executeSql(`
        CREATE TABLE IF NOT EXISTS achievements (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          is_unlocked INTEGER DEFAULT 0,
          progress INTEGER DEFAULT 0,
          target INTEGER DEFAULT 0,
          unlocked_date INTEGER,
          reward_coins INTEGER DEFAULT 0,
          reward_gems INTEGER DEFAULT 0,
          reward_skin_id TEXT
        )
      `);

      await db.executeSql(`
        CREATE TABLE IF NOT EXISTS game_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          score INTEGER NOT NULL,
          coins_collected INTEGER DEFAULT 0,
          gems_collected INTEGER DEFAULT 0,
          duration_seconds REAL DEFAULT 0,
          obstacles_cleared INTEGER DEFAULT 0,
          skin_used TEXT,
          ability_used TEXT,
          created_at INTEGER NOT NULL
        )
      `);

      await db.executeSql(`
        CREATE TABLE IF NOT EXISTS player_stats (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )
      `);
    } catch (error) {
      console.error('[DatabaseService] Init failed:', error);
    }
  },

  async saveGameSession(session: {
    score: number;
    coinsCollected: number;
    gemsCollected: number;
    durationSeconds: number;
    obstaclesCleared: number;
    skinUsed: string;
    abilityUsed: string | null;
  }): Promise<void> {
    if (!db) return;
    try {
      await db.executeSql(
        `INSERT INTO game_sessions (score, coins_collected, gems_collected, duration_seconds, obstacles_cleared, skin_used, ability_used, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          session.score,
          session.coinsCollected,
          session.gemsCollected,
          session.durationSeconds,
          session.obstaclesCleared,
          session.skinUsed,
          session.abilityUsed,
          Date.now(),
        ],
      );

      // Keep only last 50 sessions
      await db.executeSql(
        `DELETE FROM game_sessions WHERE id NOT IN (SELECT id FROM game_sessions ORDER BY created_at DESC LIMIT 50)`,
      );
    } catch (error) {
      console.error('[DatabaseService] saveGameSession failed:', error);
    }
  },

  async getRecentSessions(limit: number = 50): Promise<any[]> {
    if (!db) return [];
    try {
      const [results] = await db.executeSql(
        'SELECT * FROM game_sessions ORDER BY created_at DESC LIMIT ?',
        [limit],
      );
      const sessions = [];
      for (let i = 0; i < results.rows.length; i++) {
        sessions.push(results.rows.item(i));
      }
      return sessions;
    } catch {
      return [];
    }
  },

  async saveAchievement(achievement: {
    id: string;
    name: string;
    description: string;
    isUnlocked: boolean;
    progress: number;
    target: number;
    rewardCoins: number;
    rewardGems: number;
    rewardSkinId?: string;
  }): Promise<void> {
    if (!db) return;
    try {
      await db.executeSql(
        `INSERT OR REPLACE INTO achievements (id, name, description, is_unlocked, progress, target, unlocked_date, reward_coins, reward_gems, reward_skin_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          achievement.id,
          achievement.name,
          achievement.description,
          achievement.isUnlocked ? 1 : 0,
          achievement.progress,
          achievement.target,
          achievement.isUnlocked ? Date.now() : null,
          achievement.rewardCoins,
          achievement.rewardGems,
          achievement.rewardSkinId ?? null,
        ],
      );
    } catch (error) {
      console.error('[DatabaseService] saveAchievement failed:', error);
    }
  },

  async getAchievements(): Promise<any[]> {
    if (!db) return [];
    try {
      const [results] = await db.executeSql('SELECT * FROM achievements ORDER BY id');
      const achievements = [];
      for (let i = 0; i < results.rows.length; i++) {
        achievements.push(results.rows.item(i));
      }
      return achievements;
    } catch {
      return [];
    }
  },

  async setStat(key: string, value: string): Promise<void> {
    if (!db) return;
    try {
      await db.executeSql(
        'INSERT OR REPLACE INTO player_stats (key, value, updated_at) VALUES (?, ?, ?)',
        [key, value, Date.now()],
      );
    } catch {
      // Silently fail
    }
  },

  async getStat(key: string): Promise<string | null> {
    if (!db) return null;
    try {
      const [results] = await db.executeSql('SELECT value FROM player_stats WHERE key = ?', [key]);
      if (results.rows.length > 0) {
        return results.rows.item(0).value;
      }
    } catch {
      // Silently fail
    }
    return null;
  },

  async clearAll(): Promise<void> {
    if (!db) return;
    try {
      await db.executeSql('DELETE FROM achievements');
      await db.executeSql('DELETE FROM game_sessions');
      await db.executeSql('DELETE FROM player_stats');
    } catch {
      // Silently fail
    }
  },

  async close(): Promise<void> {
    if (db) {
      await db.close();
      db = null;
    }
  },
};
