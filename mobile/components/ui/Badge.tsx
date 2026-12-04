import React from 'react';
import { View, type ViewProps } from 'react-native';

import { Typography } from '@/components/ui/Typography';
import { colors, radius } from '@/theme';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

interface BadgeProps extends ViewProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
}

const toneMap: Record<BadgeTone, { bg: string; text: string; border: string }> = {
  neutral: {
    bg: colors.surfaceSecondary,
    text: colors.textSecondary,
    border: colors.border,
  },
  accent: {
    bg: colors.accentLight,
    text: colors.accentDark,
    border: '#BFDBFE',
  },
  success: {
    bg: '#DCFCE7',
    text: '#15803D',
    border: '#BBF7D0',
  },
  warning: {
    bg: '#FEF3C7',
    text: '#B45309',
    border: '#FDE68A',
  },
  danger: {
    bg: '#FEE2E2',
    text: '#B91C1C',
    border: '#FECACA',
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
          gap: 5,
          alignSelf: 'flex-start',
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: radius.full,
          backgroundColor: palette.bg,
          borderWidth: 1,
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
