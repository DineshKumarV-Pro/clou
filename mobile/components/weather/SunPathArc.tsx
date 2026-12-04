import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface SunPathArcProps {
  sunrise: string;
  sunset: string;
  progress: number; // 0..1
}

export function SunPathArc({ sunrise, sunset, progress }: SunPathArcProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const width = 260;
  const height = 84;
  const padX = 20;
  const horizonY = 66;
  const r = (width - padX * 2) / 2;
  const cx = width / 2;
  const cy = horizonY;

  const angle = Math.PI * (1 - clamped);
  const sunX = cx + r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);

  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="caption" color={colors.textSecondary}>
          SUNRISE & SUNSET
        </Typography>
        <Typography variant="caption" color={colors.weather.sunny} style={{ fontWeight: '600' }}>
          {Math.round(clamped * 100)}% daylight
        </Typography>
      </View>

      <View style={{ alignItems: 'center', marginTop: spacing.sm }}>
        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          <Line
            x1={8}
            y1={horizonY}
            x2={width - 8}
            y2={horizonY}
            stroke={colors.border}
            strokeWidth={1.5}
          />
          <Path
            d={arcPath}
            stroke={colors.border}
            strokeWidth={2}
            strokeDasharray="4 4"
            fill="none"
          />
          <Circle
            cx={sunX}
            cy={sunY}
            r={9}
            fill="#FEF3C7"
            stroke={colors.weather.sunny}
            strokeWidth={2.5}
          />
        </Svg>
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: spacing.xs,
        }}
      >
        <View>
          <Typography variant="caption" color={colors.textMuted}>
            Sunrise
          </Typography>
          <Typography variant="body" style={{ fontWeight: '600' }}>
            {sunrise}
          </Typography>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Typography variant="caption" color={colors.textMuted}>
            Sunset
          </Typography>
          <Typography variant="body" style={{ fontWeight: '600' }}>
            {sunset}
          </Typography>
        </View>
      </View>
    </Card>
  );
}
