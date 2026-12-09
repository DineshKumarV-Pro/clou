export const colors = {
  // 60% Dominant — Canvas & Surfaces (02_Foundation)
  background: '#F4F7FC',
  surface: '#FFFFFF',
  surfaceSecondary: '#E8EEF9',
  surfaceElevated: '#FFFFFF',
  brandNavy: '#0B1F4B',

  // 30% Secondary — Hairlines, Ink & Signal Blue
  border: '#D9E1F0',
  textPrimary: '#0B1F4B',
  textSecondary: '#46547A',
  textMuted: '#5F6C8E',
  textInverse: '#FFFFFF',
  accent: '#2563EB',
  accentLight: '#E8EEF9',
  accentSoft: '#93C5FD',
  accentDark: '#1F55CC',

  // 10% Accent — The Point (mark/ring only, never text) & Point Text
  highlight: '#F97316',
  highlightText: '#C2410C',
  highlightSoft: '#FDBA74',

  // Air quality 5-level palette (label on every chip)
  aqi: {
    good: '#4FC3A5',
    moderate: '#F2CB4E',
    sensitive: '#F59E5B',
    unhealthy: '#EC6B80',
    severe: '#9B4DC4',
  },

  // Condition tints (chips and small fields only — no full-screen weather washes)
  conditionTints: {
    clear: '#FFF4DB',
    cloud: '#E6ECF6',
    rain: '#DCE8FD',
    storm: '#E9E4F6',
    snow: '#DFF1F6',
    night: '#E1E5F4',
  },

  // Weather-based accents
  weather: {
    sunny: '#F97316',
    cloudy: '#46547A',
    rainy: '#2563EB',
    stormy: '#0B1F4B',
    snowy: '#93C5FD',
    foggy: '#5F6C8E',
    clearNight: '#0B1F4B',
    partlyCloudy: '#FDBA74',
  },

  // Weather information
  status: {
    success: '#166534',
    warning: '#92400E',
    danger: '#B91C1C',
    info: '#2563EB',
  },

  // Chart colors
  chart: {
    temperature: '#F97316',
    rainfall: '#2563EB',
    wind: '#14B8A6',
    humidity: '#2563EB',
    uv: '#C2410C',
  },
} as const;

export type WeatherCondition = keyof typeof colors.weather;