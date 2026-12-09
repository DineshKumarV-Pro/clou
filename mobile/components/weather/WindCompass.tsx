import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { Badge } from '@/components/ui/Badge';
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
  const size = 112;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <Card
      style={{ flex: 1 }}
      accessibilityLabel={`Wind ${formatSpeed(speedKmh)} from ${cardinal}, gusts ${formatSpeed(gustKmh)}`}
    >
      <Typography variant="overline" color={colors.textMuted}>
        Wind
      </Typography>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: spacing.sm,
          gap: spacing.md,
        }}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={cx}
            cy={cy}
            r={38}
            fill="none"
            stroke={colors.textSecondary}
            strokeWidth={4}
            strokeDasharray="2 8.47"
          />

          <SvgText
            x={cx}
            y={13}
            fontSize={10}
            fontWeight="600"
            fill={colors.textMuted}
            textAnchor="middle"
          >
            N
          </SvgText>
          <SvgText
            x={104}
            y={60}
            fontSize={10}
            fontWeight="600"
            fill={colors.textMuted}
            textAnchor="middle"
          >
            E
          </SvgText>
          <SvgText
            x={cx}
            y={107}
            fontSize={10}
            fontWeight="600"
            fill={colors.textMuted}
            textAnchor="middle"
          >
            S
          </SvgText>
          <SvgText
            x={8}
            y={60}
            fontSize={10}
            fontWeight="600"
            fill={colors.textMuted}
            textAnchor="middle"
          >
            W
          </SvgText>

          <G transform={`translate(${cx} ${cy}) rotate(${degrees})`}>
            <Path
              d="M0 -24L9 -4L0 -10L-9 -4Z"
              fill={colors.textPrimary}
            />
            <Circle
              cx={0}
              cy={-28}
              r={4.5}
              fill={colors.surface}
              stroke={colors.highlight}
              strokeWidth={3}
            />
          </G>
        </Svg>

        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <Typography
            variant="heading"
            style={{
              fontSize: 34,
              lineHeight: 38,
              fontWeight: '300',
              fontVariant: ['tabular-nums'],
            }}
          >
            {formatSpeed(speedKmh)}
          </Typography>
          <Typography
            variant="subtext"
            color={colors.textSecondary}
            style={{ marginTop: 2 }}
          >
            From {cardinal} · {degrees}°
          </Typography>
          <Badge
            label={`Gusts ${formatSpeed(gustKmh)}`}
            tone="neutral"
            style={{ marginTop: spacing.sm }}
          />
        </View>
      </View>
    </Card>
  );
}
