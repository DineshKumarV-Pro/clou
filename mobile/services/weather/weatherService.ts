import {
  getCachedWeather,
  upsertCachedWeather,
} from '@/database/weatherCacheRepo';
import { getGatewayBaseUrl } from '@/services/weather/gatewayClient';
import { metNoAdapter } from '@/services/weather/providers/metno/client';
import { openWeatherAdapter } from '@/services/weather/providers/openweather/client';
import { weatherApiAdapter } from '@/services/weather/providers/weatherapi/client';
import {
  deduplicateRequest,
  isProviderInCooldown,
  recordProviderFailure,
  recordProviderSuccess,
} from '@/services/weather/quotaManager';
import type {
  WeatherFetchParams,
  WeatherProviderAdapter,
} from '@/services/weather/types';
import type { ClouWeather } from '@/types/weather';

const PROVIDER_CHAIN: WeatherProviderAdapter[] = [
  openWeatherAdapter,
  weatherApiAdapter,
  metNoAdapter,
];

/**
 * Fetches normalized ClouWeather using:
 * 1. Fresh SQLite cache (unless forceRefresh = true)
 * 2. Deduplicated gateway fetch across commercial-eligible providers
 * 3. Stale/offline SQLite cache fallback on network or quota failures
 */
export async function getWeatherForLocation(
  params: WeatherFetchParams,
  options: { forceRefresh?: boolean; isOffline?: boolean } = {}
): Promise<ClouWeather | null> {
  const cached = await getCachedWeather(params.lat, params.lon);

  if (options.isOffline) {
    if (!cached) return null;
    return {
      ...cached.weather,
      metadata: {
        ...cached.weather.metadata,
        freshness: 'offline',
      },
    };
  }

  if (!options.forceRefresh && cached && !cached.isExpired) {
    return cached.weather;
  }

  if (!getGatewayBaseUrl()) {
    if (__DEV__) {
      console.warn(
        '[CLOU Weather] EXPO_PUBLIC_WEATHER_GATEWAY_URL is not configured; falling back to cache/sample.'
      );
    }
    return cached ? cached.weather : null;
  }

  const dedupeKey = `weather:${params.lat.toFixed(2)},${params.lon.toFixed(2)}`;

  return deduplicateRequest(dedupeKey, async () => {
    for (const adapter of PROVIDER_CHAIN) {
      if (isProviderInCooldown(adapter.id)) {
        continue;
      }

      try {
        const fresh = await adapter.fetchWeather(params);
        recordProviderSuccess(adapter.id);
        await upsertCachedWeather(fresh);
        return fresh;
      } catch (err) {
        recordProviderFailure(adapter.id, err);
        if (__DEV__) {
          const code =
            err && typeof err === 'object' && 'code' in err
              ? String((err as { code: unknown }).code)
              : 'UNKNOWN_ERROR';
          const message = err instanceof Error ? err.message : 'Request failed';
          console.warn(`[CLOU Weather] ${adapter.id} failed (${code}): ${message}`);
        }
      }
    }

    // All live providers failed or are in cooldown -> return stale cache if available
    if (cached) {
      return {
        ...cached.weather,
        metadata: {
          ...cached.weather.metadata,
          freshness: 'stale',
        },
      };
    }

    return null;
  });
}
