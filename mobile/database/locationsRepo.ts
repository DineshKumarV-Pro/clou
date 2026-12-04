import { getDatabase } from '@/database/client';

export interface SavedLocationRecord {
  id: string;
  name: string;
  region: string | null;
  country: string | null;
  lat: number;
  lon: number;
  isCurrent: boolean;
  sortOrder: number;
  createdAtMs: number;
}

export async function getSavedLocations(): Promise<SavedLocationRecord[]> {
  const db = await getDatabase();
  if (!db) return [];

  const rows = await db.getAllAsync<{
    id: string;
    name: string;
    region: string | null;
    country: string | null;
    lat: number;
    lon: number;
    is_current: number;
    sort_order: number;
    created_at_ms: number;
  }>('SELECT * FROM saved_locations ORDER BY is_current DESC, sort_order ASC, created_at_ms ASC');

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    region: r.region,
    country: r.country,
    lat: r.lat,
    lon: r.lon,
    isCurrent: r.is_current === 1,
    sortOrder: r.sort_order,
    createdAtMs: r.created_at_ms,
  }));
}

export async function upsertSavedLocation(
  loc: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>
): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  // Prevent duplicate non-current locations within ~2km
  if (!loc.isCurrent) {
    const existing = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM saved_locations
       WHERE is_current = 0
         AND ABS(lat - ?) < 0.02
         AND ABS(lon - ?) < 0.02`,
      [loc.lat, loc.lon]
    );
    if (existing && existing.id !== loc.id) {
      return;
    }
  }

  const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) AS max_order FROM saved_locations'
  );
  const nextOrder = (maxRow?.max_order ?? -1) + 1;

  await db.runAsync(
    `INSERT OR REPLACE INTO saved_locations
      (id, name, region, country, lat, lon, is_current, sort_order, created_at_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      loc.id,
      loc.name,
      loc.region,
      loc.country,
      loc.lat,
      loc.lon,
      loc.isCurrent ? 1 : 0,
      nextOrder,
      Date.now(),
    ]
  );
}

export async function removeSavedLocation(id: string): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.runAsync('DELETE FROM saved_locations WHERE id = ? AND is_current = 0', [id]);
}

export async function addRecentSearch(loc: {
  id: string;
  name: string;
  region: string | null;
  country: string | null;
  lat: number;
  lon: number;
}): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.runAsync(
    `INSERT OR REPLACE INTO recent_searches
      (id, name, region, country, lat, lon, searched_at_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [loc.id, loc.name, loc.region, loc.country, loc.lat, loc.lon, Date.now()]
  );

  // Keep only the 8 most recent searches
  await db.runAsync(
    `DELETE FROM recent_searches WHERE id NOT IN (
       SELECT id FROM recent_searches ORDER BY searched_at_ms DESC LIMIT 8
     )`
  );
}

export async function getRecentSearches(): Promise<
  Omit<SavedLocationRecord, 'isCurrent' | 'sortOrder' | 'createdAtMs'>[]
> {
  const db = await getDatabase();
  if (!db) return [];

  return db.getAllAsync(
    'SELECT id, name, region, country, lat, lon FROM recent_searches ORDER BY searched_at_ms DESC LIMIT 8'
  );
}
