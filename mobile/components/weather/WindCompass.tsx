import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

interface WindCompassProps {
  speedKmh: number;
  gustKmh: number;
  degrees: number;
  cardinal: string;
}

export function WindCompass({
  speedKmh,
  gustKmh,
  degrees,
  cardinal,
}: WindCompassProps) {
  const { formatSpeed } = useUnits();
  const size = 104;
  const cx = size / 2;
  const cy = size / 2;
  const r = 42;

  return (
    <Card style={{ flex: 1 }}>
      <Typography variant="caption" color={colors.textSecondary}>
        WIND
      </Typography>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: spacing.md,
          gap: spacing.sm,
        }}
      >
        <View style={{ flex: 1 }}>
          <Typography variant="title" style={{ fontSize: 22 }}>
            {formatSpeed(speedKmh)}
          </Typography>
          <Typography
            variant="caption"
            color={colors.textSecondary}
            style={{ marginTop: 4 }}
          >
            From {cardinal} ({degrees}°)
          </Typography>
          <Typography
            variant="caption"
            color={colors.textMuted}
            style={{ marginTop: 2 }}
          >
            Gusts {formatSpeed(gustKmh)}
          </Typography>
        </View>

        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            stroke={colors.border}
            strokeWidth={1.5}
            fill={colors.surfaceSecondary}
          />
          <Circle
            cx={cx}
            cy={cy}
            r={r - 10}
            stroke={colors.border}
            strokeWidth={1}
            strokeDasharray="2 4"
            fill="none"
          />

          <SvgText x={cx} y={16} fontSize={9} fontWeight="700" fill={colors.textSecondary} textAnchor="middle">
            N
          </SvgText>
          <SvgText x={cx} y={size - 9} fontSize={9} fontWeight="600" fill={colors.textMuted} textAnchor="middle">
            S
          </SvgText>
          <SvgText x={11} y={cy + 3} fontSize={9} fontWeight="600" fill={colors.textMuted} textAnchor="middle">
            W
          </SvgText>
          <SvgText x={size - 11} y={cy + 3} fontSize={9} fontWeight="600" fill={colors.textMuted} textAnchor="middle">
            E
          </SvgText>

          <Line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - 24}
            stroke={colors.chart.wind}
            strokeWidth={2.5}
            strokeLinecap="round"
            transform={`rotate(${degrees}, ${cx}, ${cy})`}
          />
          <Polygon
            points={`${cx},${cy - 29} ${cx - 4},${cy - 20} ${cx + 4},${cy - 20}`}
            fill={colors.chart.wind}
            transform={`rotate(${degrees}, ${cx}, ${cy})`}
          />
          <Circle cx={cx} cy={cy} r={4} fill={colors.surface} stroke={colors.chart.wind} strokeWidth={2} />
        </Svg>
      </View>
    </Card>
  );
}
