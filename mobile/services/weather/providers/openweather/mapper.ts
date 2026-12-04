import { getProviderAttribution } from '@/services/weather/attribution';
import type {
  OpenWeatherAirPollutionPayload,
  OpenWeatherCurrentPayload,
  OpenWeatherForecastPayload,
} from '@/services/weather/providers/openweather/schemas';
import type { WeatherCondition } from '@/theme';
import type {
  ClouAirQuality,
  ClouDailyItem,
  ClouHourlyItem,
  ClouWeather,
} from '@/types/weather';
import { calculateDaylightProgress, calculateMoonPhase } from '@/utils/astronomy';
import {
  calculateDewPointC,
  degreesToCardinal,
  getBeaufortScale,
  msToKmh,
} from '@/utils/weatherMath';

export function mapOpenWeatherCondition(id: number, icon: string): WeatherCondition {
  const isNight = icon.endsWith('n');
  if (id >= 200 && id < 300) return 'stormy';
  if (id >= 300 && id < 600) return 'rainy';
  if (id >= 600 && id < 700) return 'snowy';
  if (id >= 700 && id < 800) return 'foggy';
  if (id === 800) return isNight ? 'clearNight' : 'sunny';
  if (id === 801 || id === 802) return 'partlyCloudy';
  return 'cloudy';
}

function mapOwmAqiCategory(owmAqi: number): string {
  switch (owmAqi) {
    case 1:
      return 'Good';
    case 2:
      return 'Fair';
    case 3:
      return 'Moderate';
    case 4:
      return 'Poor';
    case 5:
      return 'Very Poor';
    default:
      return 'Unknown';
  }
}

function formatIsoTime(unixSec: number | undefined): string | null {
  if (!unixSec) return null;
  return new Date(unixSec * 1000).toISOString();
}

export function mapOpenWeatherToClou(
  current: OpenWeatherCurrentPayload,
  forecast: OpenWeatherForecastPayload | null,
  aqi: OpenWeatherAirPollutionPayload | null,
  metaOverrides?: { name?: string; region?: string | null; country?: string | null }
): ClouWeather {
  const primaryCond = current.weather[0];
  const condition = mapOpenWeatherCondition(primaryCond.id, primaryCond.icon);
  const humidity = current.main.humidity ?? null;
  const tempC = current.main.temp;
  const windKmh = current.wind?.speed !== undefined ? Math.round(msToKmh(current.wind.speed) * 10) / 10 : null;
  const gustKmh = current.wind?.gust !== undefined ? Math.round(msToKmh(current.wind.gust) * 10) / 10 : null;
  const degrees = current.wind?.deg ?? null;
  const beaufort = getBeaufortScale(windKmh);

  const sunriseMs = current.sys?.sunrise ? current.sys.sunrise * 1000 : null;
  const sunsetMs = current.sys?.sunset ? current.sys.sunset * 1000 : null;
  const moon = calculateMoonPhase(new Date(current.dt * 1000));

  const hourly: ClouHourlyItem[] = (forecast?.list ?? []).slice(0, 12).map((slot) => {
    const cond = slot.weather[0];
    return {
      timestamp: new Date(slot.dt * 1000).toISOString(),
      tempC: slot.main.temp,
      condition: mapOpenWeatherCondition(cond.id, cond.icon),
      conditionLabel: cond.description,
      precipChancePct: slot.pop !== undefined ? Math.round(slot.pop * 100) : null,
      precipMm: slot.rain?.['3h'] ?? null,
      windKmh: slot.wind?.speed !== undefined ? Math.round(msToKmh(slot.wind.speed) * 10) / 10 : null,
      humidityPct: slot.main.humidity ?? null,
    };
  });

  // Group 3-hour slots into daily buckets (up to 5 days on OpenWeather Free)
  const dayBuckets = new Map<string, OpenWeatherForecastPayload['list']>();
  for (const slot of forecast?.list ?? []) {
    const dayKey = new Date(slot.dt * 1000).toISOString().slice(0, 10);
    const list = dayBuckets.get(dayKey) ?? [];
    list.push(slot);
    dayBuckets.set(dayKey, list);
  }

  const daily: ClouDailyItem[] = Array.from(dayBuckets.entries())
    .slice(0, 5)
    .map(([dayKey, slots]) => {
      const temps = slots.map((s) => s.main.temp);
      const pops = slots.map((s) => s.pop ?? 0);
      const midSlot = slots[Math.floor(slots.length / 2)] ?? slots[0];
      const cond = midSlot.weather[0];
      const totalRain = slots.reduce((sum, s) => sum + (s.rain?.['3h'] ?? 0), 0);

      return {
        timestamp: `${dayKey}T12:00:00.000Z`,
        condition: mapOpenWeatherCondition(cond.id, cond.icon),
        summary: cond.description,
        lowC: Math.min(...temps),
        highC: Math.max(...temps),
        precipChancePct: Math.round(Math.max(...pops) * 100),
        precipMmTotal: Math.round(totalRain * 10) / 10,
        humidityPct: midSlot.main.humidity ?? null,
        windKmh:
          midSlot.wind?.speed !== undefined
            ? Math.round(msToKmh(midSlot.wind.speed) * 10) / 10
            : null,
        uvMax: null, // OpenWeather Classic Free does not supply UV index
      };
    });

  const aqiEntry = aqi?.list?.[0];
  const airQuality: ClouAirQuality | null = aqiEntry
    ? {
        provider: 'openweather',
        aqi: aqiEntry.main.aqi * 25, // Display-normalized 25..125 index; raw scale 1..5
        category: mapOwmAqiCategory(aqiEntry.main.aqi),
        pm25: aqiEntry.components.pm2_5 ?? null,
        pm10: aqiEntry.components.pm10 ?? null,
        no2: aqiEntry.components.no2 ?? null,
        o3: aqiEntry.components.o3 ?? null,
        co: aqiEntry.components.co ?? null,
        so2: aqiEntry.components.so2 ?? null,
        isStationMeasurement: false,
        observationTimestamp: formatIsoTime(aqiEntry.dt),
      }
    : null;

  return {
    location: {
      id: `${current.coord.lat.toFixed(2)},${current.coord.lon.toFixed(2)}`,
      name: metaOverrides?.name ?? (current.name || 'Selected Location'),
      region: metaOverrides?.region ?? null,
      country: metaOverrides?.country ?? current.sys?.country ?? null,
      lat: current.coord.lat,
      lon: current.coord.lon,
      timezoneOffsetSec: current.timezone ?? null,
    },
    current: {
      tempC,
      feelsLikeC: current.main.feels_like ?? null,
      feelsLikeOrigin: current.main.feels_like !== undefined ? 'measured' : null,
      highC: daily[0]?.highC ?? current.main.temp_max ?? null,
      lowC: daily[0]?.lowC ?? current.main.temp_min ?? null,
      condition,
      conditionLabel: primaryCond.description,
      humidityPct: humidity,
      dewPointC: calculateDewPointC(tempC, humidity),
      dewPointOrigin: humidity !== null ? 'derived' : null,
      uvIndex: null, // Not included in OpenWeather Classic Free
      visibilityKm:
        current.visibility !== undefined
          ? Math.round((current.visibility / 1000) * 10) / 10
          : null,
      pressureHpa: current.main.pressure ?? null,
      pressureTrend: null,
      cloudCoverPct: current.clouds?.all ?? null,
    },
    wind: {
      speedKmh: windKmh,
      gustKmh,
      degrees,
      cardinal: degreesToCardinal(degrees),
      beaufortScale: beaufort?.scale ?? null,
      beaufortLabel: beaufort?.label ?? null,
    },
    precipitation: {
      probabilityPct: hourly[0]?.precipChancePct ?? null,
      rainMm1h: current.rain?.['1h'] ?? null,
      snowMm1h: current.snow?.['1h'] ?? null,
    },
    hourly,
    daily,
    airQuality,
    sun: {
      sunrise: formatIsoTime(current.sys?.sunrise),
      sunset: formatIsoTime(current.sys?.sunset),
      daylightProgress: calculateDaylightProgress(sunriseMs, sunsetMs),
      origin: sunriseMs && sunsetMs ? 'measured' : 'derived',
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
      provider: 'openweather',
      observationTimestamp: formatIsoTime(current.dt),
      forecastIssueTimestamp: hourly[0]?.timestamp ?? null,
      lastUpdatedTimestamp: new Date().toISOString(),
      freshness: 'live',
      cacheStatus: 'miss',
      quality: forecast ? 'complete' : 'partial',
      forecastHorizonDays: daily.length > 0 ? daily.length : 0,
      availableFields: ['current', 'wind', 'sun', ...(forecast ? ['hourly', 'daily'] : []), ...(aqi ? ['airQuality'] : [])],
      attributions: [getProviderAttribution('openweather')],
    },
  };
}
