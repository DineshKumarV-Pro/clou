
import {
  getCurrentWeather,
  getFiveDayForecast,
  getAirPollution,
} from "../providers/openweather.provider";

import {
  getRealtimeWeather,
} from "../providers/tomorrowio.provider";

/**
 * Resolves an optional settled dataset result, recording a warning if it failed.
 */
function resolveOptionalDataset<T>(
  result: PromiseSettledResult<T>,
  datasetLabel: string,
  warnings: string[]
): T | null {
  if (result.status === "fulfilled") {
    return result.value;
  }

  const reason =
    result.reason instanceof Error
      ? result.reason.message
      : String(result.reason);
  warnings.push(`${datasetLabel} data unavailable: ${reason}`);
  return null;
}

export async function getWeatherDashboard(city: string) {
  const currentWeather = await getCurrentWeather(city);

  const [forecastResult, airPollutionResult] = await Promise.allSettled([
    getFiveDayForecast(city),
    getAirPollution(
      currentWeather.coord.lat,
      currentWeather.coord.lon
    ),
  ]);

  const warnings: string[] = [];
  const forecast = resolveOptionalDataset(
    forecastResult,
    "Forecast",
    warnings
  );
  const airQuality = resolveOptionalDataset(
    airPollutionResult,
    "Air-quality",
    warnings
  );

  return {
    location: {
      name: currentWeather.name,
      country: currentWeather.sys.country,
      coordinates: currentWeather.coord,
    },
    current: currentWeather,
    forecast,
    airQuality,
    warnings,
    provider: "OpenWeather",
  };
}

export async function compareWeatherProviders(city: string) {
  const results = await Promise.allSettled([
    getCurrentWeather(city),
    getRealtimeWeather(city),
  ]);

  return {
    openWeather:
      results[0].status === "fulfilled"
        ? results[0].value
        : { error: String(results[0].reason) },

    tomorrowIo:
      results[1].status === "fulfilled"
        ? results[1].value
        : { error: String(results[1].reason) },
  };
}
