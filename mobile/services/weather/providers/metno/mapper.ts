import { getProviderAttribution } from '@/services/weather/attribution';
import type { MetNoForecastPayload } from '@/services/weather/providers/metno/schemas';
import type { WeatherCondition } from '@/theme';
import type { ClouHourlyItem, ClouWeather } from '@/types/weather';
import {
  calculateDaylightProgress,
  calculateMoonPhase,
  calculateSolarTimesUtc,
} from '@/utils/astronomy';
import {
  calculateDewPointC,
  calculateFeelsLikeC,
  degreesToCardinal,
  getBeaufortScale,
  msToKmh,
} from '@/utils/weatherMath';

function mapMetNoSymbol(symbol?: string): { condition: WeatherCondition; label: string } {
  if (!symbol) return { condition: 'partlyCloudy', label: 'Variable' };
  const s = symbol.toLowerCase();
  if (s.includes('thunder')) return { condition: 'stormy', label: 'Thunderstorm' };
  if (s.includes('snow') || s.includes('sleet')) return { condition: 'snowy', label: 'Snow' };
  if (s.includes('rain') || s.includes('drizzle')) return { condition: 'rainy', label: 'Rain' };
  if (s.includes('fog')) return { condition: 'foggy', label: 'Fog' };
  if (s.includes('clearsky_night')) return { condition: 'clearNight', label: 'Clear Night' };
  if (s.includes('clearsky')) return { condition: 'sunny', label: 'Clear Sky' };
  if (s.includes('partlycloudy') || s.includes('fair')) {
    return { condition: 'partlyCloudy', label: 'Partly Cloudy' };
  }
  return { condition: 'cloudy', label: 'Cloudy' };
}

export function mapMetNoToClou(
  payload: MetNoForecastPayload,
  coords: { lat: number; lon: number; name?: string; region?: string | null; country?: string | null }
): ClouWeather {
  const series = payload.properties.timeseries;
  const nowEntry = series[0];
  const details = nowEntry.data.instant.details;

  const tempC = details.air_temperature ?? null;
  const humidity = details.relative_humidity ?? null;
  const windKmh =
    details.wind_speed !== undefined ? Math.round(msToKmh(details.wind_speed) * 10) / 10 : null;
  const degrees = details.wind_from_direction ?? null;
  const beaufort = getBeaufortScale(windKmh);

  const symbol =
    nowEntry.data.next_1_hours?.summary?.symbol_code ??
    nowEntry.data.next_6_hours?.summary?.symbol_code;
  const mappedCond = mapMetNoSymbol(symbol);

  const hourly: ClouHourlyItem[] = series.slice(0, 12).map((slot) => {
    const slotSym =
      slot.data.next_1_hours?.summary?.symbol_code ??
      slot.data.next_6_hours?.summary?.symbol_code;
    const cond = mapMetNoSymbol(slotSym);
    return {
      timestamp: slot.time,
      tempC: slot.data.instant.details.air_temperature ?? null,
      condition: cond.condition,
      conditionLabel: cond.label,
      precipChancePct: null, // MET Norway compact provides mm, not probability %
      precipMm:
        slot.data.next_1_hours?.details?.precipitation_amount ??
        slot.data.next_6_hours?.details?.precipitation_amount ??
        null,
      windKmh:
        slot.data.instant.details.wind_speed !== undefined
          ? Math.round(msToKmh(slot.data.instant.details.wind_speed) * 10) / 10
          : null,
      humidityPct: slot.data.instant.details.relative_humidity ?? null,
    };
  });

  const solar = calculateSolarTimesUtc(coords.lat, coords.lon);
  const moon = calculateMoonPhase();

  return {
    location: {
      id: `${coords.lat.toFixed(2)},${coords.lon.toFixed(2)}`,
      name: coords.name ?? 'Selected Location',
      region: coords.region ?? null,
      country: coords.country ?? null,
      lat: coords.lat,
      lon: coords.lon,
      timezoneOffsetSec: null,
    },
    current: {
      tempC,
      feelsLikeC: calculateFeelsLikeC(tempC, humidity, windKmh),
      feelsLikeOrigin: tempC !== null ? 'derived' : null,
      highC: null,
      lowC: null,
      condition: mappedCond.condition,
      conditionLabel: mappedCond.label,
      humidityPct: humidity,
      dewPointC: calculateDewPointC(tempC, humidity),
      dewPointOrigin: tempC !== null && humidity !== null ? 'derived' : null,
      uvIndex: null,
      visibilityKm: null,
      pressureHpa: details.air_pressure_at_sea_level ?? null,
      pressureTrend: null,
      cloudCoverPct: details.cloud_area_fraction ?? null,
    },
    wind: {
      speedKmh: windKmh,
      gustKmh: null,
      degrees,
      cardinal: degreesToCardinal(degrees),
      beaufortScale: beaufort?.scale ?? null,
      beaufortLabel: beaufort?.label ?? null,
    },
    precipitation: {
      probabilityPct: null,
      rainMm1h: nowEntry.data.next_1_hours?.details?.precipitation_amount ?? null,
      snowMm1h: null,
    },
    hourly,
    daily: [],
    airQuality: null,
    sun: {
      sunrise: solar ? new Date(solar.sunriseMs).toISOString() : null,
      sunset: solar ? new Date(solar.sunsetMs).toISOString() : null,
      daylightProgress: solar
        ? calculateDaylightProgress(solar.sunriseMs, solar.sunsetMs)
        : null,
      origin: 'derived',
    },
    moon: {
      phase: moon.phaseName,
      illuminationPct: moon.illuminationPct,
      moonrise: null,
      moonset: null,
      origin: 'derived',
    },
    alerts: [],
    metadata: {
      provider: 'metno',
      observationTimestamp: nowEntry.time,
      forecastIssueTimestamp: payload.properties.meta.updated_at,
      lastUpdatedTimestamp: new Date().toISOString(),
      freshness: 'live',
      cacheStatus: 'miss',
      quality: 'partial',
      forecastHorizonDays: 1,
      availableFields: ['current', 'wind', 'hourly', 'sun', 'moon'],
      attributions: [getProviderAttribution('metno')],
    },
  };
}
