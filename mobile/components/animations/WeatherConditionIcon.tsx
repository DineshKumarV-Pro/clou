import React, { useEffect } from 'react';
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  Wind,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ambientTiming } from '@/animations/presets';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors, type WeatherCondition } from '@/theme';

interface WeatherConditionIconProps {
  condition: WeatherCondition;
  size?: number;
  animated?: boolean;
}

export function WeatherConditionIcon({
  condition,
  size = 28,
  animated = true,
}: WeatherConditionIconProps) {
  const translateY = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!animated || reducedMotion) {
      translateY.value = 0;
      return;
    }
    translateY.value = withRepeat(
      withSequence(withTiming(-3, ambientTiming), withTiming(0, ambientTiming)),
      -1,
      true
    );
  }, [animated, reducedMotion, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const renderIcon = () => {
    const strokeWidth = size > 40 ? 1.6 : 1.9;
    switch (condition) {
      case 'sunny':
        return <Sun size={size} color={colors.weather.sunny} strokeWidth={strokeWidth} />;
      case 'partlyCloudy':
        return (
          <CloudSun
            size={size}
            color={colors.weather.partlyCloudy}
            strokeWidth={strokeWidth}
          />
        );
      case 'cloudy':
        return <Cloud size={size} color={colors.weather.cloudy} strokeWidth={strokeWidth} />;
      case 'rainy':
        return <CloudRain size={size} color={colors.weather.rainy} strokeWidth={strokeWidth} />;
      case 'stormy':
        return (
          <CloudLightning
            size={size}
            color={colors.weather.stormy}
            strokeWidth={strokeWidth}
          />
        );
      case 'snowy':
        return <CloudSnow size={size} color={colors.weather.snowy} strokeWidth={strokeWidth} />;
      case 'foggy':
        return <Wind size={size} color={colors.weather.foggy} strokeWidth={strokeWidth} />;
      case 'clearNight':
        return (
          <Moon size={size} color={colors.weather.clearNight} strokeWidth={strokeWidth} />
        );
      default:
        return (
          <CloudSun
            size={size}
            color={colors.weather.partlyCloudy}
            strokeWidth={strokeWidth}
          />
        );
    }
  };

  return <Animated.View style={animStyle}>{renderIcon()}</Animated.View>;
}
