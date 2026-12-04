export const colors = {
  // 60% Dominant — Backgrounds & Surfaces
  background: '#EEF4FF',
  surface: '#FFFFFF',
  surfaceSecondary: '#EAF2FF',
  surfaceElevated: '#FFFFFF',
  brandNavy: '#0B1F4B',

  // 30% Secondary — Structure, Typography & Brand Blue
  border: '#CFE0FF',
  textPrimary: '#0B1F4B',
  textSecondary: '#475A7C',
  textMuted: '#7C93B8',
  textInverse: '#FFFFFF',
  accent: '#2563EB',
  accentLight: '#DCE9FF',
  accentSoft: '#93C5FD',
  accentDark: '#0B1F4B',

  // 10% Accent — Focal Highlights & Solar Core
  highlight: '#F97316',
  highlightSoft: '#FDBA74',

  // Weather-based accents
  weather: {
    sunny: '#F97316',
    cloudy: '#475A7C',
    rainy: '#2563EB',
    stormy: '#0B1F4B',
    snowy: '#93C5FD',
    foggy: '#7C93B8',
    clearNight: '#0B1F4B',
    partlyCloudy: '#FDBA74',
  },

  // Weather information
  status: {
    success: '#16A34A',
    warning: '#F97316',
    danger: '#DC2626',
    info: '#2563EB',
  },

  // Chart colors
  chart: {
    temperature: '#F97316',
    rainfall: '#2563EB',
    wind: '#14B8A6',
    humidity: '#93C5FD',
    uv: '#FDBA74',
  },
} as const;

export type WeatherCondition = keyof typeof colors.weather;