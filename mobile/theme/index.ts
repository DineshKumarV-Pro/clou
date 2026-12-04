import { colors } from './colors';
import { typography } from './typography';
import { spacing, radius, layout } from './spacing';

export const theme = {
  colors,
  typography,
  spacing,
  radius,
  layout,
} as const;

export {
  colors,
  typography,
  spacing,
  radius,
  layout,
};

export type { WeatherCondition } from './colors';