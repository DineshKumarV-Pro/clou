import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ChevronRight, Moon } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing, typography } from '@/theme';

interface MoonPhaseDiscProps {
  phase: string;
  illumination: number;
  moonrise: string;
  moonset: string;
  onPress?: () => void;
}

export function MoonPhaseDisc({
  phase,
  illumination,
  moonrise,
  moonset,
  onPress,
}: MoonPhaseDiscProps) {
  const size = 86;
  const radius = 37;
  const cx = size / 2;
  const cy = size / 2;
  const litFraction = Math.max(0, Math.min(1, illumination / 100));
  const terminatorRadius = Math.abs(1 - 2 * litFraction) * radius;
  const waxing = !phase.toLowerCase().includes('waning');
  const outerSweep = waxing ? 1 : 0;
  const terminatorSweep =
    litFraction >= 0.5 ? (waxing ? 1 : 0) : (waxing ? 0 : 1);
  const phasePath =
    `M ${cx} ${cy - radius} ` +
    `A ${radius} ${radius} 0 0 ${outerSweep} ${cx} ${cy + radius} ` +
    `A ${terminatorRadius} ${radius} 0 0 ${terminatorSweep} ${cx} ${cy - radius} Z`;

  return (
    <Card style={{ padding: spacing.lg, gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Moon size={16} color={colors.accent} />
          <Typography variant="overline" color={colors.textMuted}>
            Moon
          </Typography>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open lunar calendar"
          onPress={onPress}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
        >
          <Typography variant="caption" color={colors.accent} style={{ fontSize: 12 }}>
            Lunar calendar
          </Typography>
          <ChevronRight size={14} color={colors.accent} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle cx={cx} cy={cy} r={radius} fill={colors.brandNavy} />
          <Path d={phasePath} fill={colors.surfaceSecondary} />
        </Svg>

        <View style={{ flex: 1, gap: 3 }}>
          <Typography
            variant="title"
            style={{
              fontFamily: typography.fontFamily.display,
              fontSize: 30,
              lineHeight: 34,
              fontWeight: '300',
              fontVariant: ['tabular-nums'],
            }}
          >
            {Math.round(illumination)}
            <Typography
              variant="caption"
              color={colors.textSecondary}
              style={{ fontSize: 12 }}
            >
              {' '}% lit
            </Typography>
          </Typography>
          <Typography variant="body" style={{ fontWeight: '600' }}>
            {phase || 'Moon phase unavailable'}
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} style={{ fontSize: 11 }}>
            Rise {moonrise} · Set {moonset}
          </Typography>
        </View>
      </View>
    </Card>
  );
}
