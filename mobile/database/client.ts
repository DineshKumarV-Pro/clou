import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'clou_weather.db';
const CURRENT_SCHEMA_VERSION = 2;

let dbPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= CURRENT_SCHEMA_VERSION) {
    return;
  }

  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS weather_cache (
      cache_key TEXT PRIMARY KEY NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      provider TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      observation_ts TEXT,
      updated_at_ms INTEGER NOT NULL,
      expires_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_weather_cache_expires
      ON weather_cache (expires_at_ms);

    CREATE TABLE IF NOT EXISTS saved_locations (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      region TEXT,
      country TEXT,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      is_current INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at_ms INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recent_searches (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      region TEXT,
      country TEXT,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      searched_at_ms INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_preferences (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    PRAGMA user_version = ${CURRENT_SCHEMA_VERSION};
  `);
}

/**
 * Returns the initialized SQLite database instance on native platforms,
 * or null on web where SQLite is not used.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }

  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(DB_NAME);
        await migrate(db);
        return db;
      } catch (err) {
        dbPromise = null;
        console.warn('[CLOU DB] Failed to initialize SQLite:', err);
        return null;
      }
    })();
  }

  return dbPromise;
}
