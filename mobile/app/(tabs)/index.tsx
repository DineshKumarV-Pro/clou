import React, { useState } from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  MapPin,
  MoreVertical,
  Search,
} from 'lucide-react-native';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Typography } from '@/components/ui/Typography';
import { OfflineFirstView } from '@/features/current-weather/OfflineFirstView';
import { TodayBentoGrid } from '@/features/current-weather/TodayBentoGrid';
import { TodayInsightsAndMore } from '@/features/current-weather/TodayInsightsAndMore';
import { TodayWeatherDetails } from '@/features/current-weather/TodayWeatherDetails';
import { WeatherHeroCard } from '@/features/current-weather/WeatherHeroCard';
import { HourlyStrip } from '@/features/forecast/HourlyStrip';
import { LocationSearchSheet } from '@/features/locations/LocationSearchSheet';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useWeather } from '@/hooks/useWeather';
import { useActiveLocation, usePreferences } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

function formatTimeOrUnavailable(
  value: string | null,
  timeFormat: '12h' | '24h',
): string {
  if (!value) return 'unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'unavailable';
  const time = format(date, timeFormat === '24h' ? 'HH:mm' : 'h:mm a');
  return timeFormat === '24h' ? time : time.toLowerCase();
}

export default function HomeScreen() {
  const router = useRouter();
  const {
    activeLocation,
    savedLocations,
    addSavedLocation,
    setActiveLocation,
  } = useActiveLocation();
  const { preferences } = usePreferences();
  const { isOffline } = useNetworkStatus();
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [metricDetail, setMetricDetail] = useState<
    'aqi' | 'uv' | 'sunmoon' | null
  >(null);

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

  if (isOffline && weather.metadata.provider === 'sample') {
    return (
      <OfflineFirstView
        locationName={activeLocation.name}
        onRetry={() => {
          refetch();
        }}
      />
    );
  }

  const alertCount = weather.alerts.length;
  const updatedDate = new Date(weather.metadata.lastUpdatedTimestamp);
  const updatedTimeText = Number.isNaN(updatedDate.getTime())
    ? 'JUST NOW'
    : format(
        updatedDate,
        preferences.timeFormat === '24h' ? 'HH:mm' : 'h:mm a'
      ).toUpperCase();
  const freshnessPrefix =
    weather.metadata.provider === 'sample'
      ? 'SAMPLE'
      : weather.metadata.freshness.toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenContainer
        refreshing={isRefetching}
        onRefresh={() => {
          refetch();
        }}
      >
        {/* Top Header */}
        <View style={{ gap: 2, marginBottom: spacing.md }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: spacing.sm,
            }}
          >
            <ScalePressable
              haptic="selection"
              onPress={() => router.push('/(tabs)/locations')}
              accessibilityRole="button"
              accessibilityLabel={`Active place ${weather.location.name}. Tap to switch.`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                minHeight: 48,
                paddingHorizontal: 16,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                boxShadow: '0px 1px 3px rgba(11, 31, 75, 0.08)',
              }}
            >
              <MapPin size={17} color={colors.textPrimary} />
              <Typography
                variant="body"
                color={colors.textPrimary}
                style={{ fontWeight: '600', fontSize: 16 }}
              >
                {weather.location.name}
              </Typography>
              <ChevronDown size={16} color={colors.textPrimary} />
            </ScalePressable>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ScalePressable
                haptic="selection"
                onPress={() => setSearchOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Search place"
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Search size={21} color={colors.textPrimary} />
              </ScalePressable>

              <ScalePressable
                haptic="selection"
                onPress={() => setAlertsOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={
                  alertCount > 0 ? `${alertCount} weather alerts` : 'No active alerts'
                }
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <Bell size={21} color={colors.textPrimary} />
              </ScalePressable>

              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/(tabs)/settings')}
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                style={{
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MoreVertical size={20} color={colors.textPrimary} />
              </ScalePressable>
            </View>
          </View>

          <ScalePressable
            haptic="selection"
            onPress={() => setSourcesOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${freshnessPrefix}, updated ${updatedTimeText}. Tap for sources.`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              alignSelf: 'flex-start',
              minHeight: 44,
              marginLeft: 2,
            }}
          >
            <PointDot size={10} strokeWidth={3} />
            <Typography
              variant="overline"
              color={colors.textSecondary}
              style={{ fontSize: 11, letterSpacing: 0.9 }}
            >
              {freshnessPrefix} · UPDATED {updatedTimeText}
            </Typography>
            <ChevronRight size={14} color={colors.textSecondary} />
          </ScalePressable>
        </View>

        <View>
          <WeatherHeroCard weather={weather} />
        </View>

        <View style={{ paddingTop: spacing.lg, gap: spacing.md }}>
          {weather.hourly.length > 0 ? (
            <HourlyStrip
              data={weather.hourly}
              variant="home"
              onOpenForecast={() => router.push('/(tabs)/forecast')}
            />
          ) : null}

          <TodayBentoGrid
            weather={weather}
            onPressAqi={() => setMetricDetail('aqi')}
            onPressUv={() => setMetricDetail('uv')}
          />

          <TodayInsightsAndMore
            weather={weather}
            onOpenForecast={() => router.push('/(tabs)/forecast')}
          />

          <TodayWeatherDetails
            weather={weather}
            onOpenSunMoon={() => setMetricDetail('sunmoon')}
          />
        </View>
      </ScreenContainer>

      <LocationSearchSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        existingIds={savedLocations.map((l) => l.id)}
        onAddLocation={async (loc) => {
          await addSavedLocation(loc);
          setActiveLocation({ ...loc, sortOrder: 0, createdAtMs: Date.now() });
        }}
      />

      <BottomSheet
        visible={alertsOpen}
        onClose={() => setAlertsOpen(false)}
        title="Weather alerts"
      >
        {weather.alerts.length > 0 ? (
          <View style={{ gap: spacing.md }}>
            {weather.alerts.map((al) => (
              <Card key={al.id} style={{ gap: 4 }}>
                <Typography variant="overline" color={colors.highlightText}>
                  {al.severity}
                </Typography>
                <Typography variant="title" style={{ fontSize: 17 }}>
                  {al.title}
                </Typography>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {al.description}
                </Typography>
              </Card>
            ))}
          </View>
        ) : (
          <Typography variant="body" color={colors.textSecondary}>
            No active weather alerts for {weather.location.name}.
          </Typography>
        )}
      </BottomSheet>

      <BottomSheet
        visible={sourcesOpen}
        onClose={() => setSourcesOpen(false)}
        title="Data and sources"
      >
        <View style={{ gap: spacing.md }}>
          {weather.metadata.attributions.map((attr) => (
            <View
              key={attr.provider}
              style={{
                paddingVertical: spacing.sm,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                gap: 2,
              }}
            >
              <Typography variant="overline" color={colors.textMuted}>
                {attr.provider}
              </Typography>
              <Typography variant="body">{attr.text}</Typography>
            </View>
          ))}
        </View>
      </BottomSheet>

      <BottomSheet
        visible={metricDetail !== null}
        onClose={() => setMetricDetail(null)}
        title={
          metricDetail === 'aqi'
            ? 'Air quality'
            : metricDetail === 'uv'
              ? 'UV index'
              : 'Sun and moon'
        }
      >
        {metricDetail === 'aqi' ? (
          <View style={{ gap: spacing.sm }}>
            <Typography variant="body">
              {weather.airQuality?.aqi != null
                ? `AQI ${Math.round(weather.airQuality.aqi)} · ${weather.airQuality.category ?? 'Measured'}`
                : 'Air quality data is unavailable for this location.'}
            </Typography>
            {weather.airQuality?.pm25 != null ? (
              <Typography variant="subtext" color={colors.textSecondary}>
                PM2.5 {weather.airQuality.pm25.toFixed(1)} µg/m³
                {weather.airQuality.pm10 != null
                  ? ` · PM10 ${weather.airQuality.pm10.toFixed(1)} µg/m³`
                  : ''}
              </Typography>
            ) : null}
          </View>
        ) : metricDetail === 'uv' ? (
          <View style={{ gap: spacing.sm }}>
            <Typography variant="body">
              Current UV index: {weather.current.uvIndex ?? 'Unavailable'}.
            </Typography>
            <Typography variant="subtext" color={colors.textSecondary}>
              Sun protection is advised when the UV index is 3 or higher.
            </Typography>
          </View>
        ) : metricDetail === 'sunmoon' ? (
          <View style={{ gap: spacing.sm }}>
            <Typography variant="body">
              Sunrise {formatTimeOrUnavailable(weather.sun.sunrise, preferences.timeFormat)} · Sunset{' '}
              {formatTimeOrUnavailable(weather.sun.sunset, preferences.timeFormat)}
            </Typography>
            <Typography variant="subtext" color={colors.textSecondary}>
              {weather.moon.phase} · {Math.round(weather.moon.illuminationPct)}% illuminated
            </Typography>
          </View>
        ) : null}
      </BottomSheet>
    </View>
  );
}
