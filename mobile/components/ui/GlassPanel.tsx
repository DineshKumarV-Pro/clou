import React from 'react';
import { Platform, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

import { colors, radius } from '@/theme';

interface GlassPanelProps extends ViewProps {
  intensity?: number;
  borderRadius?: number;
}

export function GlassPanel({
  children,
  intensity = 32,
  borderRadius = radius['2xl'],
  style,
  ...props
}: GlassPanelProps) {
  return (
    <View
      {...props}
      style={[
        {
          borderRadius,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(226, 232, 240, 0.9)',
          backgroundColor:
            Platform.OS === 'android'
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(255, 255, 255, 0.72)',
        },
        style,
      ]}
    >
      <BlurView
        pointerEvents="none"
        intensity={intensity}
        tint="light"
        style={{
          position: 'absolute',
          inset: 0,
        }}
      />
      {children}
    </View>
  );
}
