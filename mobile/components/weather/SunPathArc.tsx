import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { ChevronRight, Sun } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing, typography } from '@/theme';

interface SunPathArcProps {
  sunrise: string;
  sunset: string;
  daylight: string;
  progress: number | null;
  goldenHour: string;
  onPress?: () => void;
}

export function SunPathArc({
  sunrise,
  sunset,
  daylight,
  progress,
  goldenHour,
  onPress,
}: SunPathArcProps) {
  const clampedProgress =
    progress === null ? null : Math.max(0, Math.min(1, progress));
  const pointX = clampedProgress === null ? 150 : 20 + clampedProgress * 260;
  const pointY =
    clampedProgress === null
      ? 0
      : 78 - 288 * clampedProgress * (1 - clampedProgress);

  return (
    <Card style={{ padding: spacing.lg, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Sun size={16} color={colors.highlight} />
          <Typography variant="overline" color={colors.textMuted}>
            Sun
          </Typography>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open sun and moon details"
          onPress={onPress}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
        >
          <Typography
            variant="caption"
            color={colors.accent}
            style={{ fontSize: 12 }}
          >
            Sun &amp; Moon
          </Typography>
          <ChevronRight size={14} color={colors.accent} />
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', height: 96, marginTop: 4 }}>
        <Svg width="100%" height={96} viewBox="0 0 300 100" preserveAspectRatio="none">
          <Path
            d="M20 78 Q150 -66 280 78"
            fill="none"
            stroke={colors.border}
            strokeWidth={2}
            strokeDasharray="4 6"
            strokeLinecap="round"
          />
          {clampedProgress !== null && clampedProgress > 0 ? (
            <Path
              d={`M20 78 Q${20 + clampedProgress * 130} ${78 - 66 * clampedProgress} ${pointX} ${pointY}`}
              fill="none"
              stroke={colors.highlight}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ) : null}
          {clampedProgress !== null ? (
            <Circle
              cx={pointX}
              cy={pointY}
              r={7}
              fill={colors.highlight}
              stroke={colors.surface}
              strokeWidth={3}
            />
          ) : null}
        </Svg>
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 1,
            backgroundColor: colors.border,
          }}
        />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
        <SunTime label="Sunrise" value={sunrise} align="left" />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Typography variant="caption" color={colors.textPrimary} style={{ fontSize: 13 }}>
            {daylight}
          </Typography>
          <Typography variant="caption" color={colors.textMuted} style={{ fontSize: 10 }}>
            DAYLIGHT
          </Typography>
        </View>
        <SunTime label="Sunset" value={sunset} align="right" />
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: spacing.sm,
        }}
      >
        <Typography variant="caption" color={colors.textSecondary}>
          Golden hour
        </Typography>
        <Typography
          variant="caption"
          color={goldenHour === 'Unavailable' ? colors.textMuted : colors.textPrimary}
        >
          {goldenHour}
        </Typography>
      </View>
    </Card>
  );
}

function SunTime({
  label,
  value,
  align,
}: {
  label: string;
  value: string;
  align: 'left' | 'right';
}) {
  return (
    <View style={{ flex: 1, alignItems: align === 'left' ? 'flex-start' : 'flex-end' }}>
      <Typography
        variant="title"
        style={{
          fontFamily: typography.fontFamily.display,
          fontSize: 19,
          lineHeight: 24,
          fontWeight: '300',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Typography>
      <Typography variant="caption" color={colors.textMuted} style={{ fontSize: 10 }}>
        {label.toUpperCase()}
      </Typography>
    </View>
  );
}
