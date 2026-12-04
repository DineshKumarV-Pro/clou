import React from 'react';
import { View } from 'react-native';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { Badge } from '@/components/ui/Badge';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { formatNullableTemp, formatRelativeUpdated } from '@/utils/formatters';

interface WeatherHeroCardProps {
  weather: ClouWeather;
}

export function WeatherHeroCard({ weather }: WeatherHeroCardProps) {
  const { tempUnit, setTempUnit } = useUnits();
  const { current, metadata } = weather;

  const freshnessTone =
    metadata.freshness === 'live'
      ? 'success'
      : metadata.freshness === 'cached'
        ? 'accent'
        : 'warning';

  const freshnessLabel =
    metadata.provider === 'sample'
      ? 'Sample Data'
      : metadata.freshness === 'live'
        ? `Live · ${formatRelativeUpdated(metadata.lastUpdatedTimestamp)}`
        : metadata.freshness === 'cached'
          ? `Cached · ${formatRelativeUpdated(metadata.lastUpdatedTimestamp)}`
          : `${metadata.freshness === 'offline' ? 'Offline' : 'Stale'} · ${formatRelativeUpdated(metadata.lastUpdatedTimestamp)}`;

  return (
    <GlassPanel
      intensity={38}
      borderRadius={radius['3xl']}
      style={{
        padding: spacing['2xl'],
        elevation: 3,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
        }}
      >
        <Badge label={freshnessLabel} tone={freshnessTone} />

        <ScalePressable
          haptic="selection"
          onPress={() => setTempUnit(tempUnit === 'C' ? 'F' : 'C')}
          accessibilityLabel="Toggle temperature unit"
          style={{
            minHeight: 32,
            paddingHorizontal: 12,
            borderRadius: radius.full,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="caption" color={colors.textPrimary} style={{ fontWeight: '700' }}>
            °{tempUnit}
          </Typography>
        </ScalePressable>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: spacing.lg,
        }}
      >
        <View style={{ flex: 1 }}>
          <Typography
            variant="display"
            style={{
              fontSize: 76,
              lineHeight: 82,
              letterSpacing: -2,
              fontVariant: ['tabular-nums'],
            }}
          >
            {formatNullableTemp(current.tempC, tempUnit)}
          </Typography>
          <Typography
            variant="title"
            style={{ fontSize: 21, marginTop: 2, textTransform: 'capitalize' }}
          >
            {current.conditionLabel}
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} style={{ marginTop: 4 }}>
            Feels like {formatNullableTemp(current.feelsLikeC, tempUnit)}
          </Typography>
        </View>

        <View style={{ paddingRight: 4 }}>
          <WeatherConditionIcon condition={current.condition} size={84} />
        </View>
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: colors.border,
          marginVertical: spacing.lg,
        }}
      />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="caption" color={colors.textSecondary} style={{ fontWeight: '600' }}>
          High {formatNullableTemp(current.highC, tempUnit)}  ·  Low{' '}
          {formatNullableTemp(current.lowC, tempUnit)}
        </Typography>
        <Typography variant="caption" color={colors.textMuted}>
          {current.pressureHpa !== null ? `Pressure ${current.pressureHpa} hPa` : 'Pressure —'}
        </Typography>
      </View>
    </GlassPanel>
  );
}
