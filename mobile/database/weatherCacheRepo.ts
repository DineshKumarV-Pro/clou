import { getDatabase } from '@/database/client';
import type { ClouWeather } from '@/types/weather';

const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export interface CachedWeatherResult {
  weather: ClouWeather;
  isExpired: boolean;
  updatedAtMs: number;
}

export function makeWeatherCacheKey(lat: number, lon: number): string {
  const rLat = (Math.round(lat * 100) / 100).toFixed(2);
  const rLon = (Math.round(lon * 100) / 100).toFixed(2);
  return `${rLat},${rLon}`;
}

export async function getCachedWeather(
  lat: number,
  lon: number
): Promise<CachedWeatherResult | null> {
  const db = await getDatabase();
  if (!db) return null;

  const key = makeWeatherCacheKey(lat, lon);
  const row = await db.getFirstAsync<{
    payload_json: string;
    updated_at_ms: number;
    expires_at_ms: number;
  }>(
    'SELECT payload_json, updated_at_ms, expires_at_ms FROM weather_cache WHERE cache_key = ?',
    [key]
  );

  if (!row) return null;

  try {
    const parsed = JSON.parse(row.payload_json) as ClouWeather;
    if (!parsed || !parsed.metadata || !parsed.current) {
      throw new Error('Malformed cached weather payload');
    }

    const isExpired = Date.now() > row.expires_at_ms;
    const weather: ClouWeather = {
      ...parsed,
      metadata: {
        ...parsed.metadata,
        freshness: isExpired ? 'stale' : 'cached',
        cacheStatus: isExpired ? 'expired' : 'hit',
      },
    };

    return {
      weather,
      isExpired,
      updatedAtMs: row.updated_at_ms,
    };
  } catch {
    // Recover safely from corrupt cache entries by removing them
    await db
      .runAsync('DELETE FROM weather_cache WHERE cache_key = ?', [key])
      .catch(() => {});
    return null;
  }
}

export async function upsertCachedWeather(
  weather: ClouWeather,
  ttlMs: number = DEFAULT_CACHE_TTL_MS
): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  const key = makeWeatherCacheKey(weather.location.lat, weather.location.lon);
  const now = Date.now();
  const expiresAt = now + Math.max(60_000, ttlMs);

  await db.runAsync(
    `INSERT OR REPLACE INTO weather_cache
      (cache_key, lat, lon, provider, payload_json, observation_ts, updated_at_ms, expires_at_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      key,
      weather.location.lat,
      weather.location.lon,
      weather.metadata.provider,
      JSON.stringify(weather),
      weather.metadata.observationTimestamp,
      now,
      expiresAt,
    ]
  );
}

export async function purgeOldWeatherCache(maxAgeMs: number = 7 * 86400_000): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  const cutoff = Date.now() - maxAgeMs;
  await db.runAsync('DELETE FROM weather_cache WHERE updated_at_ms < ?', [cutoff]);
}
