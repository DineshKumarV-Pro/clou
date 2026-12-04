import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { ViewStyle } from 'react-native';

import { colors, type WeatherCondition } from '@/theme';

const conditionGradients: Record<WeatherCondition, [string, string, string]> = {
  sunny: ['#FEF3C7', '#EFF6FF', colors.background],
  partlyCloudy: ['#E0F2FE', '#F1F5F9', colors.background],
  cloudy: ['#E2E8F0', '#F1F5F9', colors.background],
  rainy: ['#DBEAFE', '#E0F2FE', colors.background],
  stormy: ['#E0E7FF', '#EDE9FE', colors.background],
  snowy: ['#E0F2FE', '#F8FAFC', colors.background],
  foggy: ['#E2E8F0', '#F8FAFC', colors.background],
  clearNight: ['#E0E7FF', '#F1F5F9', colors.background],
};

interface AtmosphericBackdropProps {
  condition: WeatherCondition;
  height?: number;
  style?: ViewStyle;
}

export function AtmosphericBackdrop({
  condition,
  height = 300,
  style,
}: AtmosphericBackdropProps) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={conditionGradients[condition] ?? conditionGradients.partlyCloudy}
      locations={[0, 0.55, 1]}
      style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height,
        },
        style,
      ]}
    />
  );
}
