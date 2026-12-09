import React from 'react';
import { Text, View } from 'react-native';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';

import { WeatherConditionIcon } from '@/components/animations/WeatherConditionIcon';
import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { ClouLogo } from '@/components/ui/ClouLogo';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useWeather } from '@/hooks/useWeather';
import { useActiveLocation, useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import { formatNullableTemp } from '@/utils/formatters';

export default function WidgetsScreen() {
  const router = useRouter();
  const { activeLocation } = useActiveLocation();
  const { tempUnit } = useUnits();

  const { data: weather } = useWeather({
    lat: activeLocation.lat,
    lon: activeLocation.lon,
    locationName: activeLocation.name,
    region: activeLocation.region,
    country: activeLocation.country,
  });

  const tempDisplay = weather
    ? formatNullableTemp(weather.current.tempC, tempUnit)
    : '—°';
  const conditionLabel = weather?.current.conditionLabel ?? 'Clear';
  const feelsDisplay = weather
    ? formatNullableTemp(weather.current.feelsLikeC, tempUnit)
    : '—°';
  const hourlyPreview = (weather?.hourly ?? []).slice(0, 4);
  const dailyPreview = (weather?.daily ?? []).slice(0, 3);

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.xl }}>
        <View>
          <Typography variant="heading">Widgets</Typography>
          <Typography variant="subtext" color={colors.textSecondary}>
            {activeLocation.name} · Home screen & quick-tile previews
          </Typography>
        </View>

        {/* Quick Settings Tile (with CLOU logo mark) */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            Quick Settings tile
          </Typography>
          <Card style={{ gap: spacing.md }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.lg,
                borderRadius: radius['2xl'],
                backgroundColor: colors.surfaceSecondary,
              }}
            >
              <ClouLogo variant="mark" height={26} />
              <View style={{ flex: 1 }}>
                <Typography variant="body" style={{ fontWeight: '600' }}>
                  CLOU
                </Typography>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {tempDisplay} · {conditionLabel}
                </Typography>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/(tabs)/maps')}
                style={{
                  height: 38,
                  paddingHorizontal: 14,
                  borderRadius: radius.full,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  justifyContent: 'center',
                }}
              >
                <Typography variant="subtext" style={{ fontWeight: '600' }}>
                  Radar
                </Typography>
              </ScalePressable>
              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/(tabs)/locations')}
                style={{
                  height: 38,
                  paddingHorizontal: 14,
                  borderRadius: radius.full,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  justifyContent: 'center',
                }}
              >
                <Typography variant="subtext" style={{ fontWeight: '600' }}>
                  Add place
                </Typography>
              </ScalePressable>
            </View>
          </Card>
        </View>

        {/* Small 2x2 Widget */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            Small widget · 2×2
          </Typography>
          <View
            style={{
              backgroundColor: colors.surfaceSecondary,
              padding: spacing.lg,
              borderRadius: radius['3xl'],
              alignSelf: 'flex-start',
              minWidth: 184,
            }}
          >
            <Card style={{ borderRadius: radius['3xl'], padding: spacing.lg, gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {activeLocation.name}
                </Typography>
                <ClouLogo variant="mark" height={16} />
              </View>
              <Text
                style={{
                  fontSize: 48,
                  lineHeight: 52,
                  fontWeight: '300',
                  color: colors.textPrimary,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {tempDisplay}
              </Text>
              <Typography variant="subtext" color={colors.textSecondary}>
                {conditionLabel} · feels {feelsDisplay}
              </Typography>
            </Card>
          </View>
        </View>

        {/* Medium 4x2 Widget */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            Medium widget · 4×2
          </Typography>
          <View
            style={{
              backgroundColor: colors.surfaceSecondary,
              padding: spacing.lg,
              borderRadius: radius['3xl'],
            }}
          >
            <Card style={{ borderRadius: radius['3xl'], padding: spacing.lg, gap: spacing.md }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <ClouLogo variant="mark" height={14} />
                    <Typography variant="subtext" color={colors.textSecondary}>
                      {activeLocation.name}
                    </Typography>
                  </View>
                  <Text
                    style={{
                      fontSize: 44,
                      lineHeight: 48,
                      fontWeight: '300',
                      color: colors.textPrimary,
                      fontVariant: ['tabular-nums'],
                      marginTop: 4,
                    }}
                  >
                    {tempDisplay}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  {hourlyPreview.map((slot, idx) => {
                    const parsed = new Date(slot.timestamp);
                    const label =
                      idx === 0
                        ? 'Now'
                        : Number.isNaN(parsed.getTime())
                          ? ''
                          : format(parsed, 'h a');
                    return (
                      <View key={`${slot.timestamp}-${idx}`} style={{ alignItems: 'center', gap: 4 }}>
                        <Typography variant="subtext" color={colors.textSecondary} style={{ fontSize: 11 }}>
                          {label}
                        </Typography>
                        <WeatherConditionIcon condition={slot.condition} size={20} animated={false} />
                        <Typography variant="subtext" style={{ fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                          {formatNullableTemp(slot.tempC, tempUnit)}
                        </Typography>
                      </View>
                    );
                  })}
                </View>
              </View>
            </Card>
          </View>
        </View>

        {/* Large 4x4 Widget */}
        {dailyPreview.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Typography variant="overline" color={colors.textMuted}>
              Large widget · 4×4
            </Typography>
            <View
              style={{
                backgroundColor: colors.surfaceSecondary,
                padding: spacing.lg,
                borderRadius: radius['3xl'],
              }}
            >
              <Card style={{ borderRadius: radius['3xl'], padding: spacing.lg, gap: spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <View>
                    <Typography variant="subtext" color={colors.textSecondary}>
                      {activeLocation.name}
                    </Typography>
                    <Text
                      style={{
                        fontSize: 56,
                        lineHeight: 60,
                        fontWeight: '300',
                        color: colors.textPrimary,
                        fontVariant: ['tabular-nums'],
                      }}
                    >
                      {tempDisplay}
                    </Text>
                  </View>
                  <Typography variant="subtext" color={colors.textSecondary} style={{ textAlign: 'right' }}>
                    {conditionLabel}. Feels {feelsDisplay}.
                  </Typography>
                </View>

                <View>
                  {dailyPreview.map((day, idx) => {
                    const parsed = new Date(day.timestamp);
                    const dayName =
                      idx === 0
                        ? 'Today'
                        : Number.isNaN(parsed.getTime())
                          ? 'Day'
                          : format(parsed, 'EEE');
                    return (
                      <View
                        key={`${day.timestamp}-${idx}`}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          height: 40,
                          borderTopWidth: 1,
                          borderTopColor: colors.border,
                        }}
                      >
                        <Typography variant="subtext" style={{ fontWeight: '600', width: 52 }}>
                          {dayName}
                        </Typography>
                        <WeatherConditionIcon condition={day.condition} size={18} animated={false} />
                        <Typography variant="subtext" color={colors.textSecondary} style={{ fontVariant: ['tabular-nums'] }}>
                          {formatNullableTemp(day.lowC, tempUnit)} – {formatNullableTemp(day.highC, tempUnit)}
                        </Typography>
                      </View>
                    );
                  })}
                </View>
              </Card>
            </View>
          </View>
        ) : null}
      </View>
    </ScreenContainer>
  );
}
