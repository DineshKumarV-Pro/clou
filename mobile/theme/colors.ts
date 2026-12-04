export const colors = {
  // Main interface
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSecondary: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',

  // Typography
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',

  // Neutral accent
  accent: '#2563EB',
  accentLight: '#DBEAFE',
  accentDark: '#1D4ED8',

  // Weather-based accents
  weather: {
    sunny: '#F59E0B',
    cloudy: '#64748B',
    rainy: '#0EA5E9',
    stormy: '#6366F1',
    snowy: '#38BDF8',
    foggy: '#94A3B8',
    clearNight: '#818CF8',
    partlyCloudy: '#FBBF24',
  },

  // Weather information
  status: {
    success: '#16A34A',
    warning: '#D97706',
    danger: '#DC2626',
    info: '#0284C7',
  },

  // Chart colors
  chart: {
    temperature: '#F97316',
    rainfall: '#0EA5E9',
    wind: '#14B8A6',
    humidity: '#3B82F6',
    uv: '#A855F7',
  },
} as const;

export type WeatherCondition = keyof typeof colors.weather;