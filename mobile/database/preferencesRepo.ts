import { getDatabase } from '@/database/client';

export type TempUnit = 'C' | 'F';
export type SpeedUnit = 'kmh' | 'mph' | 'ms';
export type RainUnit = 'mm' | 'in';
export type TimeFormat = '12h' | '24h';

export interface ClouPreferences {
  onboardingCompleted: boolean;
  howToReadDismissed: boolean;
  lastSeenVersion: string | null;
  tempUnit: TempUnit;
  speedUnit: SpeedUnit;
  rainUnit: RainUnit;
  timeFormat: TimeFormat;
  alertSevere: boolean;
  alertRain: boolean;
  alertAqi: boolean;
}

export const DEFAULT_PREFERENCES: ClouPreferences = {
  onboardingCompleted: false,
  howToReadDismissed: false,
  lastSeenVersion: null,
  tempUnit: 'C',
  speedUnit: 'kmh',
  rainUnit: 'mm',
  timeFormat: '12h',
  alertSevere: true,
  alertRain: true,
  alertAqi: false,
};

const PREFS_KEY = 'clou_user_preferences_v1';

export async function getPreferences(): Promise<ClouPreferences> {
  const db = await getDatabase();
  if (!db) return DEFAULT_PREFERENCES;

  try {
    const row = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM app_preferences WHERE key = ?',
      [PREFS_KEY]
    );
    if (!row?.value) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(row.value) as Partial<ClouPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(
  next: ClouPreferences
): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  try {
    await db.runAsync(
      'INSERT OR REPLACE INTO app_preferences (key, value) VALUES (?, ?)',
      [PREFS_KEY, JSON.stringify(next)]
    );
  } catch (err) {
    console.warn('[CLOU DB] Failed to save preferences:', err);
  }
}
