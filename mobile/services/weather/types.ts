import type { ClouWeather, ProviderId } from '@/types/weather';

export type ProviderErrorCode =
  | 'GATEWAY_UNCONFIGURED'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'RATE_LIMIT'
  | 'AUTH_ERROR'
  | 'SCHEMA_ERROR'
  | 'UPSTREAM_ERROR';

export class ProviderError extends Error {
  readonly code: ProviderErrorCode;
  readonly provider: ProviderId;
  readonly status?: number;
  readonly retryable: boolean;

  constructor(options: {
    message: string;
    code: ProviderErrorCode;
    provider: ProviderId;
    status?: number;
    retryable?: boolean;
  }) {
    super(options.message);
    this.name = 'ProviderError';
    this.code = options.code;
    this.provider = options.provider;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
  }
}

export interface GeocodingResult {
  id: string;
  name: string;
  region: string | null;
  country: string | null;
  lat: number;
  lon: number;
  provider: ProviderId;
}

export interface WeatherFetchParams {
  lat: number;
  lon: number;
  locationName?: string;
  region?: string | null;
  country?: string | null;
}

export interface WeatherProviderAdapter {
  readonly id: ProviderId;
  fetchWeather(params: WeatherFetchParams): Promise<ClouWeather>;
}
