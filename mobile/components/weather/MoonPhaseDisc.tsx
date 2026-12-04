import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface MoonPhaseDiscProps {
  phase: string;
  illumination: number;
  moonrise: string;
  moonset: string;
}

export function MoonPhaseDisc({
  phase,
  illumination,
  moonrise,
  moonset,
}: MoonPhaseDiscProps) {
  const size = 56;
  const r = 22;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={cx} cy={cy} r={r} fill="#E2E8F0" stroke={colors.border} strokeWidth={1.5} />
          <Path
            d={`M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r * 0.45} ${r} 0 1 0 ${cx} ${cy - r} Z`}
            fill={colors.weather.clearNight}
          />
        </Svg>

        <View style={{ flex: 1 }}>
          <Typography variant="caption" color={colors.textSecondary}>
            MOON PHASE
          </Typography>
          <Typography variant="title" style={{ fontSize: 18, marginTop: 2 }}>
            {phase}
          </Typography>
          <Typography variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
            {illumination}% illuminated · Rise {moonrise} · Set {moonset}
          </Typography>
        </View>
      </View>
    </Card>
  );
}
