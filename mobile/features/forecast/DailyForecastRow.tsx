import React, { useState } from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { ChevronDown, ChevronUp, Droplets, Sun, Wind } from 'lucide-react-native';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import type { ClouDailyItem } from '@/types/weather';
import {
  formatNullablePercent,
  formatNullableSpeed,
  formatNullableTemp,
} from '@/utils/formatters';

interface DailyForecastRowProps {
  item: ClouDailyItem;
  index: number;
  weekMinC: number;
  weekMaxC: number;
}

export function DailyForecastRow({
  item,
  index,
  weekMinC,
  weekMaxC,
}: DailyForecastRowProps) {
  const [expanded, setExpanded] = useState(false);
  const { tempUnit, speedUnit } = useUnits();

  const parsed = new Date(item.timestamp);
  const validDate = !Number.isNaN(parsed.getTime());
  const dayName = index === 0 ? 'Today' : validDate ? format(parsed, 'EEE') : 'Day';
  const dateLabel = validDate ? format(parsed, 'MMM d') : '';

  const low = item.lowC ?? weekMinC;
  const high = item.highC ?? weekMaxC;
  const span = Math.max(1, weekMaxC - weekMinC);
  const leftPct = ((low - weekMinC) / span) * 100;
  const widthPct = Math.max(12, ((high - low) / span) * 100);

  return (
    <Card style={{ padding: spacing.lg }}>
      <ScalePressable
        haptic="selection"
        onPress={() => setExpanded((prev) => !prev)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          minHeight: 44,
        }}
      >
        <View style={{ width: 58 }}>
          <Typography variant="body" style={{ fontWeight: '600' }}>
            {dayName}
          </Typography>
          <Typography variant="caption" color={colors.textMuted} style={{ fontSize: 11 }}>
            {dateLabel}
          </Typography>
        </View>

        <View style={{ width: 32, alignItems: 'center' }}>
          <WeatherConditionIcon condition={item.condition} size={22} animated={false} />
        </View>

        <Typography
          variant="caption"
          color={colors.textMuted}
          style={{ width: 32, textAlign: 'right', fontVariant: ['tabular-nums'] }}
        >
          {formatNullableTemp(item.lowC, tempUnit)}
        </Typography>

        <View
          style={{
            flex: 1,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.surfaceSecondary,
            position: 'relative',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${leftPct}%`,
              width: `${Math.min(100 - leftPct, widthPct)}%`,
              borderRadius: 4,
              backgroundColor: colors.accent,
            }}
          />
          {index === 0 ? (
            <PointDot
              size={12}
              strokeWidth={3.5}
              style={{
                position: 'absolute',
                left: `${Math.min(92, leftPct + Math.min(100 - leftPct, widthPct) * 0.6)}%`,
                marginLeft: -6,
              }}
            />
          ) : null}
        </View>

        <Typography
          variant="caption"
          color={colors.textPrimary}
          style={{ width: 34, fontWeight: '700', fontVariant: ['tabular-nums'] }}
        >
          {formatNullableTemp(item.highC, tempUnit)}
        </Typography>

        {expanded ? (
          <ChevronUp size={16} color={colors.textMuted} />
        ) : (
          <ChevronDown size={16} color={colors.textMuted} />
        )}
      </ScalePressable>

      {expanded ? (
        <View
          style={{
            marginTop: spacing.md,
            paddingTop: spacing.md,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            gap: spacing.sm,
          }}
        >
          <Typography
            variant="caption"
            color={colors.textSecondary}
            style={{ textTransform: 'capitalize' }}
          >
            {item.summary ?? 'Forecast details'}
          </Typography>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Droplets size={14} color={colors.chart.rainfall} />
              <Typography variant="caption" color={colors.textSecondary}>
                Rain {formatNullablePercent(item.precipChancePct)}
              </Typography>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Wind size={14} color={colors.chart.wind} />
              <Typography variant="caption" color={colors.textSecondary}>
                {formatNullableSpeed(item.windKmh, speedUnit)}
              </Typography>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Sun size={14} color={colors.weather.sunny} />
              <Typography variant="caption" color={colors.textSecondary}>
                UV {item.uvMax ?? '—'}
              </Typography>
            </View>
          </View>
        </View>
      ) : null}
    </Card>
  );
}
