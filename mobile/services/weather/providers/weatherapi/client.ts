import { fetchFromGateway } from '@/services/weather/gatewayClient';
import { mapWeatherApiToClou } from '@/services/weather/providers/weatherapi/mapper';
import { weatherApiForecastSchema } from '@/services/weather/providers/weatherapi/schemas';
import {
  ProviderError,
  type WeatherFetchParams,
  type WeatherProviderAdapter,
} from '@/services/weather/types';
import type { ClouWeather } from '@/types/weather';

export const weatherApiAdapter: WeatherProviderAdapter = {
  id: 'weatherapi',

  async fetchWeather(params: WeatherFetchParams): Promise<ClouWeather> {
    const query = `lat=${params.lat}&lon=${params.lon}&provider=weatherapi`;
    const res = await fetchFromGateway<unknown>(`/v1/weather?${query}`, 'weatherapi');

    const parsed = weatherApiForecastSchema.safeParse(res.data);
    if (!parsed.success) {
      throw new ProviderError({
        message: 'WeatherAPI payload failed Zod validation',
        code: 'SCHEMA_ERROR',
        provider: 'weatherapi',
        retryable: false,
      });
    }

    return mapWeatherApiToClou(parsed.data);
  },
};
