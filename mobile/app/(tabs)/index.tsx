import React from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import { Eye, Gauge, MapPin } from 'lucide-react-native';

import { AtmosphericBackdrop } from '@/components/animations/AtmosphericBackdrop';
import { TemperatureCurveChart } from '@/components/charts/TemperatureCurveChart';
import { AttributionFooter } from '@/components/layouts/AttributionFooter';
import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { SectionHeader } from '@/components/layouts/SectionHeader';
import { ClouLogo } from '@/components/ui/ClouLogo';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Typography } from '@/components/ui/Typography';
import { AQIScaleBar } from '@/components/weather/AQIScaleBar';
import { MoonPhaseDisc } from '@/components/weather/MoonPhaseDisc';
import { RadialGauge } from '@/components/weather/RadialGauge';
import { SunPathArc } from '@/components/weather/SunPathArc';
import { WindCompass } from '@/components/weather/WindCompass';
import { AlertBanner } from '@/features/alerts/AlertBanner';
import { WeatherHeroCard } from '@/features/current-weather/WeatherHeroCard';
import { HourlyStrip } from '@/features/forecast/HourlyStrip';
import { useWeather } from '@/hooks/useWeather';
import { useActiveLocation, useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import { formatNullableDistanceKm, formatNullableTemp } from '@/utils/formatters';

function formatSunTime(isoOrText: string | null): string {
  if (!isoOrText) return '—';
  const parsed = new Date(isoOrText);
  if (Number.isNaN(parsed.getTime())) return isoOrText;
  return format(parsed, 'hh:mm a');
}

export default function HomeScreen() {
  const router = useRouter();
  const { activeLocation } = useActiveLocation();
  const { tempUnit } = useUnits();

  const { data: weather, isLoading, isRefetching, refetch } = useWeather({
    lat: activeLocation.lat,
    lon: activeLocation.lon,
    locationName: activeLocation.name,
    region: activeLocation.region,
    country: activeLocation.country,
  });

  if (isLoading || !weather) {
    return (
      <ScreenContainer>
        <View style={{ gap: spacing.lg }}>
          <Skeleton width="45%" height={28} />
          <Skeleton height={220} borderRadius={radius['3xl']} />
          <Skeleton height={110} borderRadius={radius['2xl']} />
          <Skeleton height={180} borderRadius={radius['2xl']} />
        </View>
      </ScreenContainer>
    );
  }

  const primaryAlert = weather.alerts[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AtmosphericBackdrop condition={weather.current.condition} height={320} />

      <ScreenContainer
        refreshing={isRefetching}
        onRefresh={() => {
          refetch();
        }}
        style={{ backgroundColor: 'transparent' }}
      >
        {/* Brand Header */}
        <View style={{ marginBottom: spacing.md }}>
          <ClouLogo variant="full" height={24} />
        </View>

        {/* Top Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: spacing.lg,
          }}
        >
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color={colors.accent} />
              <Typography variant="heading" style={{ fontSize: 26 }}>
                {weather.location.name}
              </Typography>
            </View>
            <Typography variant="caption" color={colors.textSecondary}>
              {[weather.location.region, weather.location.country]
                .filter(Boolean)
                .join(', ') || `${weather.location.lat.toFixed(2)}, ${weather.location.lon.toFixed(2)}`}
            </Typography>
          </View>

          <ScalePressable
            haptic="selection"
            onPress={() => router.push('/(tabs)/locations')}
            accessibilityLabel="Switch location"
            style={{
              width: 44,
              height: 44,
              borderRadius: radius.full,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MapPin size={20} color={colors.accent} />
          </ScalePressable>
        </View>

        {/* Hero */}
        <View style={{ gap: spacing.lg }}>
          <WeatherHeroCard weather={weather} />

          {primaryAlert ? (
            <AlertBanner
              title={primaryAlert.title}
              severity={primaryAlert.severity === 'warning' ? 'warning' : 'advisory'}
              description={primaryAlert.description}
              validUntil={primaryAlert.validUntil ?? 'See advisory'}
            />
          ) : null}

          {/* Hourly Strip */}
          {weather.hourly.length > 0 ? (
            <View>
              <SectionHeader
                title="Hourly forecast"
                actionLabel="Full forecast"
                onActionPress={() => router.push('/(tabs)/forecast')}
              />
              <HourlyStrip data={weather.hourly} />
            </View>
          ) : null}

          {/* Temperature Curve */}
          <TemperatureCurveChart data={weather.hourly} />

          {/* Telemetry Bento Grid */}
          <View style={{ gap: spacing.md }}>
            <SectionHeader title="Atmospheric details" />

            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <RadialGauge
                title="Humidity"
                valueLabel={
                  weather.current.humidityPct !== null
                    ? `${Math.round(weather.current.humidityPct)}%`
                    : '—'
                }
                subtitle={`Dew point ${formatNullableTemp(weather.current.dewPointC, tempUnit)}`}
                progress={(weather.current.humidityPct ?? 0) / 100}
                accentColor={colors.chart.humidity}
              />
              <RadialGauge
                title="UV Index"
                valueLabel={
                  weather.current.uvIndex !== null
                    ? `${weather.current.uvIndex}`
                    : '—'
                }
                subtitle={
                  weather.current.uvIndex === null
                    ? 'Unavailable'
                    : weather.current.uvIndex >= 6
                      ? 'High · SPF 30+'
                      : 'Moderate'
                }
                progress={(weather.current.uvIndex ?? 0) / 11}
                accentColor={colors.chart.uv}
              />
            </View>

            <WindCompass
              speedKmh={weather.wind.speedKmh ?? 0}
              gustKmh={weather.wind.gustKmh ?? weather.wind.speedKmh ?? 0}
              degrees={weather.wind.degrees ?? 0}
              cardinal={weather.wind.cardinal ?? '—'}
            />

            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <Card style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Eye size={16} color={colors.accent} />
                  <Typography variant="caption" color={colors.textSecondary}>
                    VISIBILITY
                  </Typography>
                </View>
                <Typography variant="title" style={{ fontSize: 22, marginTop: spacing.sm }}>
                  {formatNullableDistanceKm(weather.current.visibilityKm)}
                </Typography>
                <Typography variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
                  Surface visibility
                </Typography>
              </Card>

              <Card style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Gauge size={16} color={colors.accent} />
                  <Typography variant="caption" color={colors.textSecondary}>
                    PRESSURE
                  </Typography>
                </View>
                <Typography variant="title" style={{ fontSize: 22, marginTop: spacing.sm }}>
                  {weather.current.pressureHpa !== null
                    ? `${weather.current.pressureHpa}`
                    : '—'}
                </Typography>
                <Typography variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
                  {weather.current.pressureHpa !== null ? 'hPa' : 'Unavailable'}
                </Typography>
              </Card>
            </View>

            {weather.airQuality && weather.airQuality.aqi !== null ? (
              <AQIScaleBar
                aqi={weather.airQuality.aqi}
                category={weather.airQuality.category ?? 'Measured'}
                pm25={weather.airQuality.pm25 ?? 0}
                pm10={weather.airQuality.pm10 ?? 0}
              />
            ) : null}

            <SunPathArc
              sunrise={formatSunTime(weather.sun.sunrise)}
              sunset={formatSunTime(weather.sun.sunset)}
              progress={weather.sun.daylightProgress ?? 0.5}
            />

            <MoonPhaseDisc
              phase={weather.moon.phase}
              illumination={weather.moon.illuminationPct}
              moonrise={weather.moon.moonrise ?? '—'}
              moonset={weather.moon.moonset ?? '—'}
            />
          </View>

          <AttributionFooter attributions={weather.metadata.attributions} />
        </View>
      </ScreenContainer>
    </View>
  );
}
