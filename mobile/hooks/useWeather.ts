import { useQuery } from '@tanstack/react-query';

import { SAMPLE_WEATHER } from '@/constants/weather';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { getProviderAttribution } from '@/services/weather/attribution';
import { getWeatherForLocation } from '@/services/weather/weatherService';
import type { WeatherFetchParams } from '@/services/weather/types';
import type { ClouWeather } from '@/types/weather';
import { getBeaufortScale } from '@/utils/weatherMath';

function buildSampleFallback(params: WeatherFetchParams): ClouWeather {
  const s = SAMPLE_WEATHER;
  const beaufort = getBeaufortScale(s.windKmh);
  const nowIso = new Date().toISOString();

  return {
    location: {
      id: `${params.lat.toFixed(2)},${params.lon.toFixed(2)}`,
      name: params.locationName ?? s.locationName,
      region: params.region ?? s.regionLabel,
      country: params.country ?? null,
      lat: params.lat,
      lon: params.lon,
      timezoneOffsetSec: null,
    },
    current: {
      tempC: s.tempC,
      feelsLikeC: s.feelsLikeC,
      feelsLikeOrigin: 'measured',
      highC: s.highC,
      lowC: s.lowC,
      condition: s.condition,
      conditionLabel: s.conditionLabel,
      humidityPct: s.humidity,
      dewPointC: s.dewPointC,
      dewPointOrigin: 'derived',
      uvIndex: s.uvIndex,
      visibilityKm: s.visibilityKm,
      pressureHpa: s.pressureHpa,
      pressureTrend: s.pressureTrend,
      cloudCoverPct: null,
    },
    wind: {
      speedKmh: s.windKmh,
      gustKmh: s.windGustKmh,
      degrees: s.windDegrees,
      cardinal: s.windCardinal,
      beaufortScale: beaufort?.scale ?? null,
      beaufortLabel: beaufort?.label ?? null,
    },
    precipitation: {
      probabilityPct: s.hourly[0]?.precipChance ?? null,
      rainMm1h: s.hourly[0]?.precipMm ?? null,
      snowMm1h: null,
    },
    hourly: s.hourly.map((h, i) => ({
      timestamp: new Date(Date.now() + i * 3600_000).toISOString(),
      tempC: h.tempC,
      condition: h.condition,
      conditionLabel: null,
      precipChancePct: h.precipChance,
      precipMm: h.precipMm,
      windKmh: h.windKmh,
      humidityPct: null,
    })),
    daily: s.daily.map((d, i) => ({
      timestamp: new Date(Date.now() + i * 86400_000).toISOString(),
      condition: d.condition,
      summary: d.summary,
      lowC: d.lowC,
      highC: d.highC,
      precipChancePct: d.precipChance,
      precipMmTotal: null,
      humidityPct: d.humidity,
      windKmh: d.windKmh,
      uvMax: d.uvMax,
    })),
    airQuality: {
      provider: 'sample',
      aqi: s.aqi,
      category: s.aqiCategory,
      pm25: s.pm25,
      pm10: s.pm10,
      no2: null,
      o3: null,
      co: null,
      so2: null,
      isStationMeasurement: false,
      observationTimestamp: nowIso,
    },
    sun: {
      sunrise: s.sunrise,
      sunset: s.sunset,
      daylightProgress: s.daylightProgress,
      origin: 'derived',
    },
    moon: {
      phase: s.moonPhase,
      illuminationPct: s.moonIllumination,
      moonrise: s.moonrise,
      moonset: s.moonset,
      origin: 'derived',
    },
    alerts: s.alert
      ? [
          {
            id: 'sample-alert',
            title: s.alert.title,
            severity: s.alert.severity,
            description: s.alert.description,
            validUntil: s.alert.validUntil,
            source: 'Sample Advisory',
          },
        ]
      : [],
    metadata: {
      provider: 'sample',
      observationTimestamp: nowIso,
      forecastIssueTimestamp: nowIso,
      lastUpdatedTimestamp: nowIso,
      freshness: 'offline',
      cacheStatus: 'miss',
      quality: 'partial',
      forecastHorizonDays: s.daily.length,
      availableFields: ['current', 'hourly', 'daily', 'airQuality', 'sun', 'moon'],
      attributions: [getProviderAttribution('sample')],
    },
  };
}

export function useWeather(params: WeatherFetchParams) {
  const { isOffline } = useNetworkStatus();
  const coordKey = `${params.lat.toFixed(2)},${params.lon.toFixed(2)}`;
  const networkKey = isOffline ? 'offline' : 'online';

  return useQuery<ClouWeather>({
    queryKey: ['clou-weather', coordKey, networkKey],
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      const result = await getWeatherForLocation(params, { isOffline });
      if (result) return result;
      return buildSampleFallback(params);
    },
  });
}
