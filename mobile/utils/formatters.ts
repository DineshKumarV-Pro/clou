import { formatDistanceToNow } from 'date-fns';

import type { SpeedUnit, TempUnit } from '@/providers/AppProviders';
import { celsiusToFahrenheit, kmhToMph } from '@/utils/weatherMath';

export function formatNullableTemp(
  tempC: number | null,
  unit: TempUnit = 'C'
): string {
  if (tempC === null || !Number.isFinite(tempC)) return '—';
  const val = unit === 'C' ? tempC : celsiusToFahrenheit(tempC);
  return `${Math.round(val)}°`;
}

export function formatNullableSpeed(
  kmh: number | null,
  unit: SpeedUnit = 'kmh'
): string {
  if (kmh === null || !Number.isFinite(kmh)) return '—';
  if (unit === 'ms') return `${Math.round(kmh / 3.6)} m/s`;
  const val = unit === 'kmh' ? kmh : kmhToMph(kmh);
  return `${Math.round(val)} ${unit === 'kmh' ? 'km/h' : 'mph'}`;
}

export function formatNullablePercent(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return '—';
  return `${Math.round(pct)}%`;
}

export function formatNullableDistanceKm(km: number | null): string {
  if (km === null || !Number.isFinite(km)) return '—';
  return `${Math.round(km * 10) / 10} km`;
}

export function formatRelativeUpdated(isoTimestamp: string | null): string {
  if (!isoTimestamp) return 'Unknown update time';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return 'Unknown update time';
  return `Updated ${formatDistanceToNow(parsed, { addSuffix: true })}`;
}
