import type { ClouAttribution, ProviderId } from '@/types/weather';

const ATTRIBUTION_MAP: Record<ProviderId, ClouAttribution> = {
  openweather: {
    provider: 'openweather',
    text: 'Weather data provided by OpenWeather',
    url: 'https://openweathermap.org/',
  },
  weatherapi: {
    provider: 'weatherapi',
    text: 'Powered by WeatherAPI.com',
    url: 'https://www.weatherapi.com/',
  },
  metno: {
    provider: 'metno',
    text: 'Weather forecast from MET Norway (CC BY 4.0)',
    url: 'https://creativecommons.org/licenses/by/4.0/',
  },
  geoapify: {
    provider: 'geoapify',
    text: 'Powered by Geoapify · © OpenStreetMap contributors',
    url: 'https://www.geoapify.com/',
  },
  openaq: {
    provider: 'openaq',
    text: 'Air quality station data from OpenAQ',
    url: 'https://openaq.org/',
  },
  'tomorrow-dev': {
    provider: 'tomorrow-dev',
    text: 'Powered by Tomorrow.io (Dev/Testing)',
    url: 'https://www.tomorrow.io/',
  },
  sample: {
    provider: 'sample',
    text: 'Sample weather data (connect gateway for live data)',
    url: null,
  },
};

export function getProviderAttribution(provider: ProviderId): ClouAttribution {
  return ATTRIBUTION_MAP[provider];
}
