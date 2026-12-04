import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { snappySpring } from '@/animations/presets';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors, radius } from '@/theme';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const [containerWidth, setContainerWidth] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const padding = 4;
  const segmentWidth =
    containerWidth > 0 ? (containerWidth - padding * 2) / options.length : 0;

  const translateX = useSharedValue(0);

  React.useEffect(() => {
    if (segmentWidth <= 0) return;
    const target = activeIndex * segmentWidth;
    translateX.value = reducedMotion ? target : withSpring(target, snappySpring);
  }, [activeIndex, segmentWidth, reducedMotion, translateX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    width: segmentWidth,
  }));

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceSecondary,
        borderRadius: radius.xl,
        padding,
        borderWidth: 1,
        borderColor: colors.border,
        position: 'relative',
      }}
    >
      {segmentWidth > 0 && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: padding,
              bottom: padding,
              left: padding,
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              elevation: 2,
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.08,
              shadowRadius: 4,
            },
            pillStyle,
          ]}
        />
      )}

      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <ScalePressable
            key={opt.value}
            haptic="selection"
            scaleTo={0.98}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              minHeight: 40,
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
            }}
          >
            <Typography
              variant="caption"
              color={isActive ? colors.textPrimary : colors.textSecondary}
              style={{ fontWeight: isActive ? '700' : '500' }}
            >
              {opt.label}
            </Typography>
          </ScalePressable>
        );
      })}
    </View>
  );
}
