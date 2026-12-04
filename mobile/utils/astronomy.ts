/**
 * Local astronomical calculations (moon phase, daylight progress, solar times).
 * Avoids consuming API requests for deterministic solar/lunar math.
 */

const SYNODIC_MONTH_DAYS = 29.53058867;
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);
const MS_PER_DAY = 86400000;

export function calculateMoonPhase(date: Date = new Date()): {
  phaseName: string;
  illuminationPct: number;
  ageDays: number;
} {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_MS) / MS_PER_DAY;
  const ageDays =
    ((daysSince % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const fraction = ageDays / SYNODIC_MONTH_DAYS;
  const illuminationPct = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);

  let phaseName: string;
  if (ageDays < 1.84566) phaseName = 'New Moon';
  else if (ageDays < 5.53699) phaseName = 'Waxing Crescent';
  else if (ageDays < 9.22831) phaseName = 'First Quarter';
  else if (ageDays < 12.91963) phaseName = 'Waxing Gibbous';
  else if (ageDays < 16.61096) phaseName = 'Full Moon';
  else if (ageDays < 20.30228) phaseName = 'Waning Gibbous';
  else if (ageDays < 23.99361) phaseName = 'Last Quarter';
  else if (ageDays < 27.68493) phaseName = 'Waning Crescent';
  else phaseName = 'New Moon';

  return {
    phaseName,
    illuminationPct,
    ageDays: Math.round(ageDays * 10) / 10,
  };
}

export function calculateDaylightProgress(
  sunriseMs: number | null,
  sunsetMs: number | null,
  nowMs: number = Date.now()
): number | null {
  if (sunriseMs === null || sunsetMs === null) return null;
  if (!Number.isFinite(sunriseMs) || !Number.isFinite(sunsetMs)) return null;
  if (sunsetMs <= sunriseMs) return null;

  const raw = (nowMs - sunriseMs) / (sunsetMs - sunriseMs);
  return Math.max(0, Math.min(1, Math.round(raw * 100) / 100));
}

/**
 * Simplified NOAA sunrise/sunset calculation returning UTC epoch timestamps.
 * Returns null if the sun does not rise or set (polar day/night).
 */
export function calculateSolarTimesUtc(
  lat: number,
  lon: number,
  date: Date = new Date()
): { sunriseMs: number; sunsetMs: number } | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -89.9 || lat > 89.9) return null;

  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / MS_PER_DAY);

  const deg2rad = Math.PI / 180;
  const rad2deg = 180 / Math.PI;

  const lngHour = lon / 15;
  const computeEventUtcHours = (isSunrise: boolean): number | null => {
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
    const m = 0.9856 * t - 3.289;
    let l =
      m +
      1.916 * Math.sin(m * deg2rad) +
      0.02 * Math.sin(2 * m * deg2rad) +
      282.634;
    l = ((l % 360) + 360) % 360;

    let ra = rad2deg * Math.atan(0.91764 * Math.tan(l * deg2rad));
    ra = ((ra % 360) + 360) % 360;
    const lQuad = Math.floor(l / 90) * 90;
    const raQuad = Math.floor(ra / 90) * 90;
    ra = (ra + (lQuad - raQuad)) / 15;

    const sinDec = 0.39782 * Math.sin(l * deg2rad);
    const cosDec = Math.cos(Math.asin(sinDec));
    const zenith = 90.833;
    const cosH =
      (Math.cos(zenith * deg2rad) - sinDec * Math.sin(lat * deg2rad)) /
      (cosDec * Math.cos(lat * deg2rad));

    if (cosH > 1 || cosH < -1) return null;

    const h =
      (isSunrise
        ? 360 - rad2deg * Math.acos(cosH)
        : rad2deg * Math.acos(cosH)) / 15;
    const localT = h + ra - 0.06571 * t - 6.622;
    let ut = localT - lngHour;
    ut = ((ut % 24) + 24) % 24;
    return ut;
  };

  const riseHours = computeEventUtcHours(true);
  const setHours = computeEventUtcHours(false);
  if (riseHours === null || setHours === null) return null;

  const midnightUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const sunriseMs = midnightUtc + Math.round(riseHours * 3600000);
  let sunsetMs = midnightUtc + Math.round(setHours * 3600000);
  if (sunsetMs <= sunriseMs) sunsetMs += MS_PER_DAY;

  return { sunriseMs, sunsetMs };
}
