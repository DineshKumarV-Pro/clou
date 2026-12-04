import { fetchFromGateway } from '@/services/weather/gatewayClient';
import { mapMetNoToClou } from '@/services/weather/providers/metno/mapper';
import { metNoForecastSchema } from '@/services/weather/providers/metno/schemas';
import {
  ProviderError,
  type WeatherFetchParams,
  type WeatherProviderAdapter,
} from '@/services/weather/types';
import type { ClouWeather } from '@/types/weather';

export const metNoAdapter: WeatherProviderAdapter = {
  id: 'metno',

  async fetchWeather(params: WeatherFetchParams): Promise<ClouWeather> {
    const query = `lat=${params.lat}&lon=${params.lon}&provider=metno`;
    const res = await fetchFromGateway<unknown>(`/v1/forecast?${query}`, 'metno');

    const parsed = metNoForecastSchema.safeParse(res.data);
    if (!parsed.success) {
      throw new ProviderError({
        message: 'MET Norway payload failed Zod validation',
        code: 'SCHEMA_ERROR',
        provider: 'metno',
        retryable: false,
      });
    }

    return mapMetNoToClou(parsed.data, {
      lat: params.lat,
      lon: params.lon,
      name: params.locationName,
      region: params.region,
      country: params.country,
    });
  },
};
