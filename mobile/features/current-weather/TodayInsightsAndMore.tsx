import React from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { ChevronRight } from 'lucide-react-native';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing, typography } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { formatNullableTemp } from '@/utils/formatters';

interface TodayInsightsAndMoreProps {
  weather: ClouWeather;
  onOpenForecast: () => void;
}

function formatShortDay(timestamp: string, index: number): string {
  if (index === 0) return 'Today';
  const parsed = new Date(timestamp);
  return Number.isNaN(parsed.getTime()) ? `+${index}d` : format(parsed, 'EEE');
}

export function TodayInsightsAndMore({
  weather,
  onOpenForecast,
}: TodayInsightsAndMoreProps) {
  const { tempUnit } = useUnits();
  const next5 = weather.daily.slice(0, 5);
  const values = next5.flatMap((day) =>
    [day.lowC, day.highC].filter((value): value is number => value !== null),
  );
  const minTemp = values.length > 0 ? Math.min(...values) : 0;
  const maxTemp = values.length > 0 ? Math.max(...values) : 1;
  const span = Math.max(1, maxTemp - minTemp);

  if (next5.length === 0) return null;

  const currentPosition =
    weather.current.tempC !== null
      ? Math.max(
          0,
          Math.min(100, ((weather.current.tempC - minTemp) / span) * 100),
        )
      : null;

  return (
    <Card style={{ gap: spacing.md, padding: spacing.lg }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="overline" color={colors.textMuted}>
          Next 5 days
        </Typography>
        <ScalePressable
          haptic="selection"
          onPress={onOpenForecast}
          accessibilityRole="button"
          accessibilityLabel="Open 7-day forecast"
          style={{
            minHeight: 32,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography
            variant="caption"
            color={colors.accent}
            style={{ fontWeight: '600' }}
          >
            7 days
          </Typography>
          <ChevronRight size={14} color={colors.accent} />
        </ScalePressable>
      </View>

      <View>
        {next5.map((day, index) => {
          const low = day.lowC;
          const high = day.highC;
          const left =
            low !== null ? Math.max(0, ((low - minTemp) / span) * 100) : 0;
          const width =
            low !== null && high !== null
              ? Math.max(8, ((high - low) / span) * 100)
              : 0;

          return (
            <View
              key={day.timestamp}
              style={{
                minHeight: 48,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.xs,
                borderBottomWidth: index < next5.length - 1 ? 1 : 0,
                borderBottomColor: colors.border,
              }}
            >
              <Typography
                variant="caption"
                color={index === 0 ? colors.highlightText : colors.textPrimary}
                style={{
                  width: 42,
                  fontWeight: index === 0 ? '600' : '500',
                }}
              >
                {formatShortDay(day.timestamp, index)}
              </Typography>
              <View style={{ width: 26, alignItems: 'center' }}>
                <WeatherConditionIcon
                  condition={day.condition}
                  size={22}
                  animated={false}
                />
              </View>
              <Typography
                variant="caption"
                color={colors.accent}
                style={{
                  width: 32,
                  textAlign: 'right',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {day.precipChancePct === null
                  ? '—'
                  : `${Math.round(day.precipChancePct)}%`}
              </Typography>
              <Typography
                variant="caption"
                color={colors.textSecondary}
                style={{
                  width: 34,
                  textAlign: 'right',
                  fontFamily: typography.fontFamily.display,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatNullableTemp(low, tempUnit)}
              </Typography>
              <View
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: radius.full,
                  backgroundColor: colors.surfaceSecondary,
                  position: 'relative',
                  overflow: 'visible',
                }}
              >
                {width > 0 ? (
                  <View
                    style={{
                      position: 'absolute',
                      left: `${left}%`,
                      width: `${width}%`,
                      height: 5,
                      borderRadius: radius.full,
                      backgroundColor: colors.highlight,
                    }}
                  />
                ) : null}
                {index === 0 && currentPosition !== null ? (
                  <View
                    style={{
                      position: 'absolute',
                      left: `${currentPosition}%`,
                      top: -2,
                      width: 9,
                      height: 9,
                      marginLeft: -4.5,
                      borderRadius: radius.full,
                      backgroundColor: colors.surface,
                      borderWidth: 2,
                      borderColor: colors.highlight,
                    }}
                  />
                ) : null}
              </View>
              <Typography
                variant="caption"
                color={colors.textPrimary}
                style={{
                  width: 34,
                  textAlign: 'right',
                  fontFamily: typography.fontFamily.semibold,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatNullableTemp(high, tempUnit)}
              </Typography>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
