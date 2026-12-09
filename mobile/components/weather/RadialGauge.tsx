import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface RadialGaugeProps {
  title: string;
  valueLabel: string;
  subtitle: string;
  progress: number; // 0..1
  accentColor: string;
}

export function RadialGauge({
  title,
  valueLabel,
  subtitle,
  progress,
  accentColor,
}: RadialGaugeProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const size = 88;
  const strokeWidth = 8;
  const r = 34;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const dashLength = circumference * clamped;

  // Endpoint of progress arc starting at -90deg (12 o'clock)
  const angleRad = (-90 + clamped * 360) * (Math.PI / 180);
  const pointX = cx + r * Math.cos(angleRad);
  const pointY = cy + r * Math.sin(angleRad);

  return (
    <Card
      style={{ flex: 1 }}
      accessibilityLabel={`${title}: ${valueLabel}. ${subtitle}`}
    >
      <Typography variant="overline" color={colors.textMuted}>
        {title}
      </Typography>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          marginTop: spacing.sm,
        }}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={colors.surfaceSecondary}
            strokeWidth={strokeWidth}
          />
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={accentColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${dashLength} ${circumference}`}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
          <Circle
            cx={pointX}
            cy={pointY}
            r={5.5}
            fill={colors.surface}
            stroke={colors.highlight}
            strokeWidth={3.5}
          />
        </Svg>

        <View style={{ flex: 1 }}>
          <Typography
            variant="heading"
            style={{
              fontSize: 30,
              lineHeight: 34,
              fontWeight: '300',
              fontVariant: ['tabular-nums'],
            }}
          >
            {valueLabel}
          </Typography>
          <Typography
            variant="subtext"
            color={colors.textSecondary}
            style={{ marginTop: 2 }}
            numberOfLines={2}
          >
            {subtitle}
          </Typography>
        </View>
      </View>
    </Card>
  );
}
