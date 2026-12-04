import { fetchFromGateway } from '@/services/weather/gatewayClient';
import { mapOpenWeatherToClou } from '@/services/weather/providers/openweather/mapper';
import {
  openWeatherAirPollutionSchema,
  openWeatherCurrentSchema,
  openWeatherForecastSchema,
} from '@/services/weather/providers/openweather/schemas';
import {
  ProviderError,
  type WeatherFetchParams,
  type WeatherProviderAdapter,
} from '@/services/weather/types';
import type { ClouWeather } from '@/types/weather';

export const openWeatherAdapter: WeatherProviderAdapter = {
  id: 'openweather',

  async fetchWeather(params: WeatherFetchParams): Promise<ClouWeather> {
    const query = `lat=${params.lat}&lon=${params.lon}&provider=openweather`;

    const currentRes = await fetchFromGateway<unknown>(
      `/v1/weather?${query}`,
      'openweather'
    );

    const parsedCurrent = openWeatherCurrentSchema.safeParse(currentRes.data);
    if (!parsedCurrent.success) {
      throw new ProviderError({
        message: 'OpenWeather current payload failed Zod validation',
        code: 'SCHEMA_ERROR',
        provider: 'openweather',
        retryable: false,
      });
    }

    let forecastData: unknown = null;
    try {
      const forecastRes = await fetchFromGateway<unknown>(
        `/v1/forecast?${query}`,
        'openweather'
      );
      forecastData = forecastRes.data;
    } catch {
      // Forecast is optional if current weather succeeded
    }

    let aqiData: unknown = null;
    try {
      const aqiRes = await fetchFromGateway<unknown>(
        `/v1/aqi?lat=${params.lat}&lon=${params.lon}`,
        'openweather'
      );
      aqiData = aqiRes.data;
    } catch {
      // AQI is optional if current weather succeeded
    }

    const parsedForecast = forecastData
      ? openWeatherForecastSchema.safeParse(forecastData)
      : null;

    const parsedAqi = aqiData
      ? openWeatherAirPollutionSchema.safeParse(aqiData)
      : null;

    return mapOpenWeatherToClou(
      parsedCurrent.data,
      parsedForecast?.success ? parsedForecast.data : null,
      parsedAqi?.success ? parsedAqi.data : null,
      {
        name: params.locationName,
        region: params.region,
        country: params.country,
      }
    );
  },
};
