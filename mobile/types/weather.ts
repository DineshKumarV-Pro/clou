import type { WeatherCondition } from '@/theme';

export interface HourlyPoint {
  time: string;
  tempC: number;
  condition: WeatherCondition;
  precipChance: number;
  precipMm: number;
  windKmh: number;
}

export interface DailyPoint {
  id: string;
  day: string;
  dateLabel: string;
  condition: WeatherCondition;
  summary: string;
  lowC: number;
  highC: number;
  precipChance: number;
  humidity: number;
  windKmh: number;
  uvMax: number;
}

export interface WeatherLocation {
  id: string;
  name: string;
  region: string;
  country: string;
  isCurrent?: boolean;
  lat: number;
  lon: number;
  tempC: number;
  condition: WeatherCondition;
  conditionLabel: string;
  highC: number;
  lowC: number;
  localTime: string;
}

export interface CurrentWeatherData {
  locationName: string;
  regionLabel: string;
  updatedAt: string;
  tempC: number;
  feelsLikeC: number;
  highC: number;
  lowC: number;
  condition: WeatherCondition;
  conditionLabel: string;
  humidity: number;
  dewPointC: number;
  windKmh: number;
  windGustKmh: number;
  windDegrees: number;
  windCardinal: string;
  uvIndex: number;
  visibilityKm: number;
  pressureHpa: number;
  pressureTrend: 'rising' | 'steady' | 'falling';
  aqi: number;
  aqiCategory: string;
  pm25: number;
  pm10: number;
  sunrise: string;
  sunset: string;
  daylightProgress: number; // 0..1
  moonPhase: string;
  moonIllumination: number; // 0..100
  moonrise: string;
  moonset: string;
  alert?: {
    title: string;
    severity: 'advisory' | 'warning';
    description: string;
    validUntil: string;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}

// ============================================================================
// Unified Provider-Independent Weather Data Model (ClouWeather)
// ============================================================================

export type ProviderId =
  | 'openweather'
  | 'weatherapi'
  | 'metno'
  | 'geoapify'
  | 'openaq'
  | 'tomorrow-dev'
  | 'sample';

export type FreshnessStatus = 'live' | 'cached' | 'stale' | 'offline';
export type CacheStatus = 'hit' | 'miss' | 'expired';
export type DataQualityStatus = 'complete' | 'partial' | 'degraded';
export type ValueOrigin = 'measured' | 'forecast' | 'derived';

export interface ClouAttribution {
  provider: ProviderId;
  text: string;
  url: string | null;
}

export interface ClouMetadata {
  provider: ProviderId;
  observationTimestamp: string | null;
  forecastIssueTimestamp: string | null;
  lastUpdatedTimestamp: string;
  freshness: FreshnessStatus;
  cacheStatus: CacheStatus;
  quality: DataQualityStatus;
  forecastHorizonDays: number;
  availableFields: string[];
  attributions: ClouAttribution[];
}

export interface ClouNormalizedLocation {
  id: string;
  name: string;
  region: string | null;
  country: string | null;
  lat: number;
  lon: number;
  timezoneOffsetSec: number | null;
}

export interface ClouCurrent {
  tempC: number | null;
  feelsLikeC: number | null;
  feelsLikeOrigin: ValueOrigin | null;
  highC: number | null;
  lowC: number | null;
  condition: WeatherCondition;
  conditionLabel: string;
  humidityPct: number | null;
  dewPointC: number | null;
  dewPointOrigin: ValueOrigin | null;
  uvIndex: number | null;
  visibilityKm: number | null;
  pressureHpa: number | null;
  pressureTrend: 'rising' | 'steady' | 'falling' | null;
  cloudCoverPct: number | null;
}

export interface ClouWind {
  speedKmh: number | null;
  gustKmh: number | null;
  degrees: number | null;
  cardinal: string | null;
  beaufortScale: number | null;
  beaufortLabel: string | null;
}

export interface ClouPrecipitation {
  probabilityPct: number | null;
  rainMm1h: number | null;
  snowMm1h: number | null;
}

export interface ClouHourlyItem {
  timestamp: string;
  tempC: number | null;
  condition: WeatherCondition;
  conditionLabel: string | null;
  precipChancePct: number | null;
  precipMm: number | null;
  windKmh: number | null;
  humidityPct: number | null;
}

export interface ClouDailyItem {
  timestamp: string;
  condition: WeatherCondition;
  summary: string | null;
  lowC: number | null;
  highC: number | null;
  precipChancePct: number | null;
  precipMmTotal: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  uvMax: number | null;
}

export interface ClouAirQuality {
  provider: ProviderId;
  aqi: number | null;
  category: string | null;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  o3: number | null;
  co: number | null;
  so2: number | null;
  isStationMeasurement: boolean;
  observationTimestamp: string | null;
}

export interface ClouSun {
  sunrise: string | null;
  sunset: string | null;
  daylightProgress: number | null;
  origin: ValueOrigin;
}

export interface ClouMoon {
  phase: string;
  illuminationPct: number;
  moonrise: string | null;
  moonset: string | null;
  origin: ValueOrigin;
}

export interface ClouAlert {
  id: string;
  title: string;
  severity: 'advisory' | 'watch' | 'warning';
  description: string;
  validUntil: string | null;
  source: string | null;
}

export interface ClouWeather {
  location: ClouNormalizedLocation;
  current: ClouCurrent;
  wind: ClouWind;
  precipitation: ClouPrecipitation;
  hourly: ClouHourlyItem[];
  daily: ClouDailyItem[];
  airQuality: ClouAirQuality | null;
  sun: ClouSun;
  moon: ClouMoon;
  alerts: ClouAlert[];
  metadata: ClouMetadata;
}
