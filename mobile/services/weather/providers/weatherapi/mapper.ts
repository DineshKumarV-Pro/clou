import { getProviderAttribution } from '@/services/weather/attribution';
import type { WeatherApiForecastPayload } from '@/services/weather/providers/weatherapi/schemas';
import type { WeatherCondition } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { calculateMoonPhase } from '@/utils/astronomy';
import { degreesToCardinal, getBeaufortScale } from '@/utils/weatherMath';

function mapWeatherApiCode(code: number, isDay = 1): WeatherCondition {
  if (code === 1000) return isDay ? 'sunny' : 'clearNight';
  if (code === 1003) return 'partlyCloudy';
  if (code === 1006 || code === 1009) return 'cloudy';
  if (code === 1030 || code === 1135 || code === 1147) return 'foggy';
  if (code >= 1087 && code <= 1282 && (code === 1087 || code >= 1273)) return 'stormy';
  if ((code >= 1066 && code <= 1072) || (code >= 1210 && code <= 1237)) return 'snowy';
  if (code >= 1063 && code <= 1252) return 'rainy';
  return 'partlyCloudy';
}

export function mapWeatherApiToClou(payload: WeatherApiForecastPayload): ClouWeather {
  const { location, current, forecast } = payload;
  const days = (forecast?.forecastday ?? []).slice(0, 3); // Free plan max 3 days
  const today = days[0];
  const windKmh = current.wind_kph ?? null;
  const degrees = current.wind_degree ?? null;
  const beaufort = getBeaufortScale(windKmh);
  const localMoon = calculateMoonPhase(new Date(current.last_updated_epoch * 1000));

  const hourly = (today?.hour ?? []).slice(0, 12).map((h) => ({
    timestamp: new Date(h.time_epoch * 1000).toISOString(),
    tempC: h.temp_c,
    condition: mapWeatherApiCode(h.condition.code, h.is_day ?? 1),
    conditionLabel: h.condition.text,
    precipChancePct: h.chance_of_rain ?? null,
    precipMm: h.precip_mm ?? null,
    windKmh: h.wind_kph ?? null,
    humidityPct: h.humidity ?? null,
  }));

  const daily = days.map((d) => ({
    timestamp: `${d.date}T12:00:00.000Z`,
    condition: mapWeatherApiCode(d.day.condition.code, 1),
    summary: d.day.condition.text,
    lowC: d.day.mintemp_c,
    highC: d.day.maxtemp_c,
    precipChancePct: d.day.daily_chance_of_rain ?? null,
    precipMmTotal: d.day.totalprecip_mm ?? null,
    humidityPct: d.day.avghumidity ?? null,
    windKmh: d.day.maxwind_kph ?? null,
    uvMax: d.day.uv ?? null,
  }));

  return {
    location: {
      id: `${location.lat.toFixed(2)},${location.lon.toFixed(2)}`,
      name: location.name,
      region: location.region ?? null,
      country: location.country ?? null,
      lat: location.lat,
      lon: location.lon,
      timezoneOffsetSec: null,
    },
    current: {
      tempC: current.temp_c,
      feelsLikeC: current.feelslike_c ?? null,
      feelsLikeOrigin: current.feelslike_c !== undefined ? 'measured' : null,
      highC: today?.day.maxtemp_c ?? null,
      lowC: today?.day.mintemp_c ?? null,
      condition: mapWeatherApiCode(current.condition.code, current.is_day ?? 1),
      conditionLabel: current.condition.text,
      humidityPct: current.humidity ?? null,
      dewPointC: current.dewpoint_c ?? null,
      dewPointOrigin: current.dewpoint_c !== undefined ? 'measured' : null,
      uvIndex: current.uv ?? null,
      visibilityKm: current.vis_km ?? null,
      pressureHpa: current.pressure_mb ?? null,
      pressureTrend: null,
      cloudCoverPct: current.cloud ?? null,
    },
    wind: {
      speedKmh: windKmh,
      gustKmh: current.gust_kph ?? null,
      degrees,
      cardinal: degreesToCardinal(degrees),
      beaufortScale: beaufort?.scale ?? null,
      beaufortLabel: beaufort?.label ?? null,
    },
    precipitation: {
      probabilityPct: today?.day.daily_chance_of_rain ?? null,
      rainMm1h: current.precip_mm ?? null,
      snowMm1h: null,
    },
    hourly,
    daily,
    airQuality: null,
    sun: {
      sunrise: today?.astro?.sunrise ?? null,
      sunset: today?.astro?.sunset ?? null,
      daylightProgress: null,
      origin: today?.astro?.sunrise ? 'forecast' : 'derived',
    },
    moon: {
      phase: today?.astro?.moon_phase ?? localMoon.phaseName,
      illuminationPct: today?.astro?.moon_illumination ?? localMoon.illuminationPct,
      moonrise: today?.astro?.moonrise ?? null,
      moonset: today?.astro?.moonset ?? null,
      origin: today?.astro?.moon_phase ? 'forecast' : 'derived',
    },
    alerts: [],
    metadata: {
      provider: 'weatherapi',
      observationTimestamp: new Date(current.last_updated_epoch * 1000).toISOString(),
      forecastIssueTimestamp: hourly[0]?.timestamp ?? null,
      lastUpdatedTimestamp: new Date().toISOString(),
      freshness: 'live',
      cacheStatus: 'miss',
      quality: daily.length > 0 ? 'complete' : 'partial',
      forecastHorizonDays: daily.length,
      availableFields: ['current', 'wind', 'hourly', 'daily', 'sun', 'moon'],
      attributions: [getProviderAttribution('weatherapi')],
    },
  };
}
