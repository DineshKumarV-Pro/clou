import React from 'react';
import { FlatList, View } from 'react-native';
import { format } from 'date-fns';
import { ChevronRight, Clock3 } from 'lucide-react-native';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing, typography } from '@/theme';
import type { ClouHourlyItem } from '@/types/weather';
import { formatNullablePercent, formatNullableTemp } from '@/utils/formatters';

interface HourlyStripProps {
  data: ClouHourlyItem[];
  variant?: 'scroll' | 'home';
  onOpenForecast?: () => void;
}

function formatTimeLabel(item: ClouHourlyItem, index: number): string {
  if (index === 0) return 'Now';
  const parsed = new Date(item.timestamp);
  return Number.isNaN(parsed.getTime())
    ? item.timestamp
    : format(parsed, 'h a');
}

export function HourlyStrip({
  data,
  variant = 'scroll',
  onOpenForecast,
}: HourlyStripProps) {
  const { tempUnit } = useUnits();

  if (variant === 'home') {
    return (
      <Card
        style={{
          padding: spacing.lg,
          paddingRight: 0,
          gap: 10,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingRight: spacing.lg,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Clock3 size={15} color={colors.textMuted} strokeWidth={2} />
            <Typography variant="overline" color={colors.textMuted}>
              Next hours
            </Typography>
          </View>
          {onOpenForecast ? (
            <ScalePressable
              haptic="selection"
              onPress={onOpenForecast}
              accessibilityRole="button"
              accessibilityLabel="Open hourly forecast"
              style={{ minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 2 }}
            >
              <Typography
                variant="caption"
                color={colors.accent}
                style={{ fontWeight: '600' }}
              >
                Hourly
              </Typography>
              <ChevronRight size={14} color={colors.accent} />
            </ScalePressable>
          ) : null}
        </View>

        <FlatList
          horizontal
          data={data.slice(0, 7)}
          keyExtractor={(item, index) => `${item.timestamp}-${index}`}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.xs }}
          style={{ marginHorizontal: -spacing.xs }}
          renderItem={({ item, index }) => {
            const isNow = index === 0;
            const chance = Math.max(
              0,
              Math.min(100, item.precipChancePct ?? 0),
            );
            const timeLabel = formatTimeLabel(item, index);

            return (
              <View
                accessible
                accessibilityLabel={`${timeLabel}, ${formatNullableTemp(item.tempC, tempUnit)}, rain ${formatNullablePercent(item.precipChancePct)}`}
                style={{
                  width: 56,
                  minHeight: 112,
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: spacing.xs,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  backgroundColor: isNow ? colors.surfaceSecondary : 'transparent',
                }}
              >
                <Typography
                  variant="overline"
                  color={isNow ? colors.highlightText : colors.textSecondary}
                  style={{ fontSize: 10, letterSpacing: 0.4 }}
                >
                  {timeLabel.toUpperCase()}
                </Typography>
                <WeatherConditionIcon
                  condition={item.condition}
                  size={28}
                  animated={false}
                />
                <Typography
                  variant="title"
                  color={colors.textPrimary}
                  style={{
                    fontFamily: typography.fontFamily.display,
                    fontSize: 22,
                    lineHeight: 24,
                    fontWeight: '300',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {formatNullableTemp(item.tempC, tempUnit)}
                </Typography>
                <View
                  style={{
                    width: '78%',
                    height: 4,
                    borderRadius: radius.full,
                    backgroundColor: colors.border,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: `${chance}%`,
                      height: '100%',
                      borderRadius: radius.full,
                      backgroundColor: colors.accent,
                    }}
                  />
                </View>
                <Typography
                  variant="caption"
                  color={colors.textSecondary}
                  style={{ fontSize: 11, lineHeight: 14, fontVariant: ['tabular-nums'] }}
                >
                  {formatNullablePercent(item.precipChancePct)}
                </Typography>
              </View>
            );
          }}
        />
      </Card>
    );
  }

  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(item, idx) => `${item.timestamp}-${idx}`}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.xs }}
      renderItem={({ item, index }) => {
        const isNow = index === 0;
        const timeLabel = formatTimeLabel(item, index);

        return (
          <View
            accessibilityLabel={`${timeLabel}, ${formatNullableTemp(item.tempC, tempUnit)}, rain ${formatNullablePercent(item.precipChancePct)}`}
            style={{
              width: 74,
              paddingVertical: spacing.md,
              paddingHorizontal: spacing.sm,
              borderRadius: radius.md,
              backgroundColor: isNow ? colors.surfaceSecondary : colors.surface,
              borderWidth: isNow ? 0 : 1,
              borderColor: colors.border,
              alignItems: 'center',
              gap: spacing.sm,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              {isNow ? <PointDot size={8} strokeWidth={2.5} /> : null}
              <Typography
                variant="subtext"
                color={isNow ? colors.textPrimary : colors.textSecondary}
                style={{ fontWeight: isNow ? '600' : '500', fontSize: 12 }}
              >
                {timeLabel}
              </Typography>
            </View>

            <WeatherConditionIcon
              condition={item.condition}
              size={24}
              animated={false}
            />

            <Typography
              variant="title"
              color={colors.textPrimary}
              style={{ fontSize: 18, fontWeight: '500', fontVariant: ['tabular-nums'] }}
            >
              {formatNullableTemp(item.tempC, tempUnit)}
            </Typography>

            <Typography
              variant="subtext"
              color={colors.textSecondary}
              style={{ fontSize: 11, fontVariant: ['tabular-nums'] }}
            >
              {formatNullablePercent(item.precipChancePct)}
            </Typography>
          </View>
        );
      }}
    />
  );
}
