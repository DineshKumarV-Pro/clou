import React from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { PRESS_SCALE, snappySpring } from '@/animations/presets';
import { useHaptics } from '@/hooks/useHaptics';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  haptic?: 'none' | 'selection' | 'light';
  scaleTo?: number;
}

export function ScalePressable({
  children,
  onPressIn,
  onPressOut,
  onPress,
  style,
  haptic = 'light',
  scaleTo = PRESS_SCALE,
  disabled,
  ...props
}: ScalePressableProps) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();
  const haptics = useHaptics();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      onPressIn={(e) => {
        if (!reducedMotion && !disabled) {
          scale.value = withSpring(scaleTo, snappySpring);
        }
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducedMotion) {
          scale.value = withSpring(1, snappySpring);
        }
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic === 'selection') haptics.selection();
        else if (haptic === 'light') haptics.light();
        onPress?.(e);
      }}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
