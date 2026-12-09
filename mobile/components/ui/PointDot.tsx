import React from 'react';
import { View, type ViewProps } from 'react-native';

import { colors } from '@/theme';

interface PointDotProps extends ViewProps {
  size?: number;
  strokeWidth?: number;
}

/**
 * CLOU's signature "Point" marker — the logo's orange ring made functional
 * to mark "now" across charts, timelines, gauges, and alerts.
 */
export function PointDot({
  size = 14,
  strokeWidth = 4,
  style,
  ...props
}: PointDotProps) {
  return (
    <View
      {...props}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: colors.highlight,
          backgroundColor: colors.surface,
        },
        style,
      ]}
    />
  );
}
