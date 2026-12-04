import { fetchFromGateway } from '@/services/weather/gatewayClient';
import { geoapifyAutocompleteSchema } from '@/services/weather/providers/geoapify/schemas';
import { openWeatherGeocodeSchema } from '@/services/weather/providers/openweather/schemas';
import type { GeocodingResult } from '@/services/weather/types';

export async function searchLocationsViaGateway(
  query: string
): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const res = await fetchFromGateway<unknown>(
    `/v1/geocode?q=${encodeURIComponent(trimmed)}`,
    'geoapify'
  );

  if (res.headerProvider === 'openweather') {
    const parsed = openWeatherGeocodeSchema.safeParse(res.data);
    if (!parsed.success) return [];
    return parsed.data.map((item) => ({
      id: `${item.lat.toFixed(2)},${item.lon.toFixed(2)}`,
      name: item.name,
      region: item.state ?? null,
      country: item.country ?? null,
      lat: item.lat,
      lon: item.lon,
      provider: 'openweather',
    }));
  }

  const parsed = geoapifyAutocompleteSchema.safeParse(res.data);
  if (!parsed.success) return [];
  return parsed.data.results.map((item) => ({
    id: item.place_id ?? `${item.lat.toFixed(2)},${item.lon.toFixed(2)}`,
    name: item.city ?? item.name ?? 'Unknown',
    region: item.state ?? null,
    country: item.country ?? null,
    lat: item.lat,
    lon: item.lon,
    provider: 'geoapify',
  }));
}
