import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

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
  const width = 112;
  const height = 68;
  const strokeWidth = 9;
  const r = 44;
  const cx = width / 2;
  const cy = 58;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - clamped);

  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <Card style={{ flex: 1 }}>
      <Typography variant="caption" color={colors.textSecondary}>
        {title.toUpperCase()}
      </Typography>

      <View style={{ alignItems: 'center', marginTop: spacing.sm }}>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <Path
            d={arcPath}
            stroke={colors.surfaceSecondary}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d={arcPath}
            stroke={accentColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
            fill="none"
          />
        </Svg>

        <Typography
          variant="title"
          style={{ fontSize: 22, marginTop: -18 }}
        >
          {valueLabel}
        </Typography>
        <Typography
          variant="caption"
          color={colors.textSecondary}
          style={{ marginTop: 4 }}
        >
          {subtitle}
        </Typography>
      </View>
    </Card>
  );
}
