import React from 'react';
import { FlatList, View } from 'react-native';
import { format } from 'date-fns';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import type { ClouHourlyItem } from '@/types/weather';
import { formatNullablePercent, formatNullableTemp } from '@/utils/formatters';

interface HourlyStripProps {
  data: ClouHourlyItem[];
}

export function HourlyStrip({ data }: HourlyStripProps) {
  const { tempUnit } = useUnits();

  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(item, idx) => `${item.timestamp}-${idx}`}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm }}
      renderItem={({ item, index }) => {
        const isNow = index === 0;
        const parsed = new Date(item.timestamp);
        const timeLabel = isNow
          ? 'Now'
          : Number.isNaN(parsed.getTime())
            ? item.timestamp
            : format(parsed, 'h a');

        return (
          <View
            style={{
              width: 72,
              paddingVertical: spacing.md,
              paddingHorizontal: spacing.sm,
              borderRadius: radius['2xl'],
              backgroundColor: isNow ? colors.accent : colors.surface,
              borderWidth: 1,
              borderColor: isNow ? colors.accent : colors.border,
              alignItems: 'center',
              gap: spacing.sm,
            }}
          >
            <Typography
              variant="caption"
              color={isNow ? colors.textInverse : colors.textSecondary}
              style={{ fontWeight: isNow ? '700' : '500', fontSize: 12 }}
            >
              {timeLabel}
            </Typography>

            <WeatherConditionIcon
              condition={item.condition}
              size={24}
              animated={false}
            />

            <Typography
              variant="body"
              color={isNow ? colors.textInverse : colors.textPrimary}
              style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}
            >
              {formatNullableTemp(item.tempC, tempUnit)}
            </Typography>

            <Typography
              variant="caption"
              color={isNow ? colors.accentLight : colors.chart.rainfall}
              style={{ fontSize: 11, fontWeight: '600' }}
            >
              {formatNullablePercent(item.precipChancePct)}
            </Typography>
          </View>
        );
      }}
    />
  );
}
