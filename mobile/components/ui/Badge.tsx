import React from 'react';
import { View, type ViewProps } from 'react-native';

import { Typography } from '@/components/ui/Typography';
import { colors, radius } from '@/theme';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'offline';

interface BadgeProps extends ViewProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
}

const toneMap: Record<BadgeTone, { bg: string; text: string; border: string }> = {
  neutral: {
    bg: colors.surfaceSecondary,
    text: colors.textPrimary,
    border: 'transparent',
  },
  accent: {
    bg: colors.accentLight,
    text: colors.textPrimary,
    border: colors.border,
  },
  success: {
    bg: '#DCFCE7',
    text: '#166534',
    border: 'transparent',
  },
  warning: {
    bg: '#FEF3C7',
    text: '#92400E',
    border: 'transparent',
  },
  danger: {
    bg: '#FEE2E2',
    text: '#B91C1C',
    border: 'transparent',
  },
  offline: {
    bg: colors.textPrimary,
    text: colors.textInverse,
    border: 'transparent',
  },
};

export function Badge({ label, tone = 'neutral', icon, style, ...props }: BadgeProps) {
  const palette = toneMap[tone];

  return (
    <View
      {...props}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          alignSelf: 'flex-start',
          height: 28,
          paddingHorizontal: 12,
          borderRadius: 14,
          backgroundColor: palette.bg,
          borderWidth: palette.border === 'transparent' ? 0 : 1,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {icon}
      <Typography
        variant="caption"
        color={palette.text}
        style={{ fontSize: 12, fontWeight: '600' }}
      >
        {label}
      </Typography>
    </View>
  );
}
