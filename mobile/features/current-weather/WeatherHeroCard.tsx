import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, spacing, typography } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { formatNullableSpeed, formatNullableTemp } from '@/utils/formatters';

interface WeatherHeroCardProps {
  weather: ClouWeather;
}

export function WeatherHeroCard({ weather }: WeatherHeroCardProps) {
  const { tempUnit, speedUnit, setTempUnit } = useUnits();
  const { width } = useWindowDimensions();
  const { current, wind } = weather;

  const formattedTemp = formatNullableTemp(current.tempC, tempUnit);
  const numericTemp = formattedTemp.replace(/°$/, '');
  const isNarrow = width < 360;
  const tempWidth = width < 390 ? width * 0.58 : 220;
  const heroFontSize = isNarrow ? 104 : width < 390 ? 120 : 136;
  const heroLineHeight = isNarrow ? 114 : width < 390 ? 132 : 149;
  const iconSize = isNarrow ? 72 : width < 390 ? 112 : 128;
  const windText =
    wind.speedKmh !== null
      ? `Wind ${formatNullableSpeed(wind.speedKmh, speedUnit)}${wind.cardinal ? ` ${wind.cardinal}` : ''}`
      : 'Wind —';

  return (
    <View style={{ paddingVertical: spacing.xs }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: spacing.xs,
        }}
      >
        <ScalePressable
          haptic="selection"
          onPress={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}
          accessibilityRole="button"
          accessibilityLabel={`Current temperature ${formattedTemp} ${tempUnit}. Tap to switch between Celsius and Fahrenheit.`}
          style={{
            width: tempWidth,
            flexShrink: 0,
            marginLeft: -5,
          }}
        >
          <Text
            style={{
              fontFamily: typography.fontFamily.display,
              fontSize: heroFontSize,
              lineHeight: heroLineHeight,
              fontWeight: '300',
              letterSpacing: -4,
              color: colors.textPrimary,
              fontVariant: ['tabular-nums'],
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {numericTemp}
            {current.tempC !== null ? (
              <Text style={{ color: colors.highlight }}>°</Text>
            ) : null}
          </Text>
        </ScalePressable>

        <View
          style={{
            flex: 1,
            minWidth: 0,
            alignItems: 'flex-end',
            gap: spacing.xs,
            paddingBottom: isNarrow ? 0 : spacing.sm,
          }}
        >
          <WeatherConditionIcon
            condition={current.condition}
            size={iconSize}
            animated={false}
          />

          <View
            style={{
              flexDirection: isNarrow ? 'column' : 'row',
              alignItems: isNarrow ? 'stretch' : 'baseline',
              gap: isNarrow ? 2 : 10,
              width: isNarrow ? '100%' : undefined,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                justifyContent: isNarrow ? 'space-between' : 'flex-start',
                gap: 5,
              }}
            >
              <Typography variant="overline" color={colors.textMuted}>
                High
              </Typography>
              <Typography
                variant="title"
                style={{
                  fontFamily: typography.fontFamily.display,
                  fontSize: 22,
                  lineHeight: 26,
                  fontWeight: '300',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatNullableTemp(current.highC, tempUnit)}
              </Typography>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'baseline',
                justifyContent: isNarrow ? 'space-between' : 'flex-start',
                gap: 5,
              }}
            >
              <Typography variant="overline" color={colors.textMuted}>
                Low
              </Typography>
              <Typography
                variant="title"
                style={{
                  fontFamily: typography.fontFamily.display,
                  fontSize: 22,
                  lineHeight: 26,
                  fontWeight: '300',
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatNullableTemp(current.lowC, tempUnit)}
              </Typography>
            </View>
          </View>
        </View>
      </View>

      <View style={{ marginTop: spacing.xs, gap: 2 }}>
        <Typography
          variant="heading"
          style={{
            fontSize: 22,
            lineHeight: 28,
            textTransform: 'capitalize',
          }}
        >
          {current.conditionLabel}
        </Typography>
        <Typography
          variant="subtext"
          color={colors.textSecondary}
          style={{ fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] }}
        >
          Feels like {formatNullableTemp(current.feelsLikeC, tempUnit)} · {windText}
        </Typography>
      </View>
    </View>
  );
}
