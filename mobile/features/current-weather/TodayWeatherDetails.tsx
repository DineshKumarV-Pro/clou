import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import {
  Cloud,
  CloudRain,
  Eye,
  Flower2,
  Gauge,
  Sparkles,
  Wind,
} from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { MoonPhaseDisc } from '@/components/weather/MoonPhaseDisc';
import { SunPathArc } from '@/components/weather/SunPathArc';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { usePreferences, useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing, typography } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import {
  formatNullableDistanceKm,
  formatNullablePercent,
  formatNullableSpeed,
  formatNullableTemp,
} from '@/utils/formatters';

interface TodayWeatherDetailsProps {
  weather: ClouWeather;
  onOpenSunMoon?: () => void;
}

interface DetailCardProps {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  minHeight?: number;
}

function DetailCard({
  label,
  icon,
  children,
  minHeight = 152,
}: DetailCardProps) {
  return (
    <Card
      style={{
        flex: 1,
        minHeight,
        padding: spacing.lg,
        gap: spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {icon}
        <Typography
          variant="overline"
          color={colors.textMuted}
          style={{ fontSize: 10, letterSpacing: 0.8, flexShrink: 1 }}
          numberOfLines={1}
        >
          {label}
        </Typography>
      </View>
      {children}
    </Card>
  );
}

function DetailValue({
  children,
  size = 48,
}: {
  children: ReactNode;
  size?: number;
}) {
  return (
    <Typography
      variant="title"
      color={colors.textPrimary}
      style={{
        fontFamily: typography.fontFamily.display,
        fontSize: size,
        lineHeight: size,
        fontWeight: '300',
        fontVariant: ['tabular-nums'],
      }}
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      {children}
    </Typography>
  );
}

function FormattedMetric({
  value,
  size = 48,
}: {
  value: string;
  size?: number;
}) {
  const match = value.match(/^(.+?)\s+(\S+)$/);
  return (
    <DetailValue size={size}>
      {match ? match[1] : value}
      {match ? (
        <Typography
          variant="caption"
          color={colors.textSecondary}
          style={{ fontSize: 13, lineHeight: 18 }}
        >
          {' '}{match[2]}
        </Typography>
      ) : null}
    </DetailValue>
  );
}

function DetailNote({ children }: { children: ReactNode }) {
  return (
    <Typography
      variant="caption"
      color={colors.textSecondary}
      style={{ fontSize: 11, lineHeight: 15 }}
    >
      {children}
    </Typography>
  );
}

function Meter({ value, color = colors.accent }: { value: number | null; color?: string }) {
  const clampedValue = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <View
      style={{
        height: 7,
        borderRadius: 4,
        backgroundColor: colors.surfaceSecondary,
        overflow: 'hidden',
      }}
    >
      {value !== null ? (
        <View
          style={{
            width: `${clampedValue}%`,
            height: '100%',
            borderRadius: 4,
            backgroundColor: color,
          }}
        />
      ) : null}
    </View>
  );
}

function TemperatureDifferenceMeter({ difference }: { difference: number | null }) {
  const actualPosition = 50;
  const feelsPosition =
    difference === null
      ? actualPosition
      : Math.max(0, Math.min(100, actualPosition + difference * 2.5));
  const rangeStart = Math.min(actualPosition, feelsPosition);
  const rangeWidth = Math.abs(actualPosition - feelsPosition);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={
        difference === null
          ? 'Temperature comparison unavailable'
          : `Feels ${Math.abs(Math.round(difference))} degrees ${
              difference > 0 ? 'warmer' : difference < 0 ? 'cooler' : 'the same'
            } than the current temperature`
      }
      style={{
        height: 8,
        borderRadius: radius.full,
        backgroundColor: colors.surfaceSecondary,
        position: 'relative',
      }}
    >
      {difference !== null ? (
        <View
          style={{
            position: 'absolute',
            left: `${rangeStart}%`,
            width: `${rangeWidth}%`,
            top: 0,
            bottom: 0,
            borderRadius: radius.full,
            backgroundColor: colors.highlight,
          }}
        />
      ) : null}
      {difference !== null ? (
        <View
          style={{
            position: 'absolute',
            left: `${feelsPosition}%`,
            top: -4,
            width: 16,
            height: 16,
            marginLeft: -8,
            borderRadius: radius.full,
            borderWidth: 4,
            borderColor: colors.highlight,
            backgroundColor: colors.surface,
          }}
        />
      ) : null}
    </View>
  );
}

function PressureGauge({ pressureHpa }: { pressureHpa: number | null }) {
  const progress =
    pressureHpa === null
      ? null
      : Math.max(0, Math.min(1, (pressureHpa - 950) / 100));
  const angle = progress === null ? 0 : Math.PI * progress;
  const x = 50 - 40 * Math.cos(angle);
  const y = 50 - 40 * Math.sin(angle);

  return (
    <Svg
      width="100%"
      height={56}
      viewBox="0 0 100 56"
      accessibilityRole="image"
      accessibilityLabel={
        pressureHpa === null
          ? 'Pressure gauge unavailable'
          : `Pressure ${Math.round(pressureHpa)} hectopascals`
      }
    >
      <Path
        d="M10 50 A40 40 0 0 1 90 50"
        fill="none"
        stroke={colors.surfaceSecondary}
        strokeWidth={8}
        strokeLinecap="round"
      />
      {progress !== null && progress > 0 ? (
        <Path
          d={`M10 50 A40 40 0 0 1 ${x} ${y}`}
          fill="none"
          stroke={colors.brandNavy}
          strokeWidth={8}
          strokeLinecap="round"
        />
      ) : null}
      {progress !== null ? (
        <Circle
          cx={x}
          cy={y}
          r={5}
          fill={colors.surface}
          stroke={colors.highlight}
          strokeWidth={3}
        />
      ) : null}
    </Svg>
  );
}

function SegmentScale({
  value,
  max,
  segments,
}: {
  value: number | null;
  max: number;
  segments: number;
}) {
  const activeSegments =
    value === null
      ? 0
      : Math.max(0, Math.min(segments, Math.ceil((value / max) * segments)));
  const peakIndex = activeSegments - 1;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={
        value === null
          ? 'Scale unavailable'
          : `${Math.round(value)} of ${max}`
      }
      style={{ flexDirection: 'row', gap: 2, height: 8 }}
    >
      {Array.from({ length: segments }).map((_, index) => (
        <View
          key={index}
          style={{
            flex: 1,
            borderRadius: radius.full,
            backgroundColor:
              index === peakIndex && activeSegments > 0
                ? colors.highlight
                : index < activeSegments
                  ? colors.brandNavy
                  : colors.surfaceSecondary,
          }}
        />
      ))}
    </View>
  );
}

function RainfallBars({ data }: { data: ClouWeather['hourly'] }) {
  const values = data.slice(0, 6).map((hour) => hour.precipMm);
  const maxAmount = Math.max(0, ...values.filter((value): value is number => value !== null));

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`Rain forecast for the next ${values.length} hours`}
      style={{
        height: 38,
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: spacing.xs,
      }}
    >
      {values.map((amount, index) => {
        const height =
          amount === null || maxAmount === 0
            ? 3
            : Math.max(4, (amount / maxAmount) * 34);
        return (
          <View
            key={`${data[index]?.timestamp ?? index}`}
            style={{
              flex: 1,
              height,
              borderRadius: radius.sm,
              backgroundColor:
                amount !== null && amount === maxAmount
                  ? colors.accent
                  : colors.accentSoft,
            }}
          />
        );
      })}
    </View>
  );
}

function getBeaufortScale(speedKmh: number | null): number | null {
  if (speedKmh === null) return null;
  const upperBounds = [1, 5, 11, 19, 28, 38, 49, 61, 74, 88, 102, 117];
  const index = upperBounds.findIndex((limit) => speedKmh < limit);
  return index < 0 ? 12 : index;
}

function getBeaufortLabel(scale: number | null): string {
  if (scale === null) return 'Gust scale unavailable';
  const labels = [
    'Calm',
    'Light air',
    'Light breeze',
    'Gentle breeze',
    'Moderate breeze',
    'Fresh breeze',
    'Strong breeze',
    'Near gale',
    'Gale',
    'Strong gale',
    'Storm',
    'Violent storm',
    'Hurricane force',
  ];
  return `Beaufort ${scale} · ${labels[scale]}`;
}

function formatClock(value: string | null, timeFormat: '12h' | '24h'): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const formatted = format(parsed, timeFormat === '24h' ? 'HH:mm' : 'h:mm a');
  return timeFormat === '24h' ? formatted : formatted.toLowerCase();
}

function formatDaylight(sunrise: string | null, sunset: string | null): string {
  if (!sunrise || !sunset) return 'Unavailable';
  const start = new Date(sunrise).getTime();
  let end = new Date(sunset).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'Unavailable';
  if (end < start) end += 24 * 60 * 60 * 1000;
  const minutes = Math.round((end - start) / 60_000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function getCloudLabel(cloudCover: number | null): string {
  if (cloudCover === null) return 'Cloud cover unavailable';
  if (cloudCover < 25) return 'Mostly clear';
  if (cloudCover < 60) return 'Partly cloudy';
  if (cloudCover < 85) return 'Mostly cloudy';
  return 'Overcast';
}

function getVisibilityLabel(visibilityKm: number | null): string {
  if (visibilityKm === null) return 'Visibility unavailable';
  if (visibilityKm < 1) return 'Very low';
  if (visibilityKm < 5) return 'Reduced';
  if (visibilityKm < 10) return 'Hazy';
  return 'Clear';
}

export function TodayWeatherDetails({
  weather,
  onOpenSunMoon,
}: TodayWeatherDetailsProps) {
  const { tempUnit, speedUnit } = useUnits();
  const { preferences } = usePreferences();

  const nextHours = weather.hourly.slice(0, 6);
  const forecastRainValues = nextHours
    .map((hour) => hour.precipMm)
    .filter((amount): amount is number => amount !== null);
  const forecastRain = forecastRainValues.length
    ? forecastRainValues.reduce((total, amount) => total + amount, 0)
    : null;
  const maxPrecipChance = nextHours.reduce<number | null>(
    (max, hour) =>
      hour.precipChancePct === null
        ? max
        : Math.max(max ?? 0, hour.precipChancePct),
    null,
  );
  const currentRain =
    weather.precipitation.rainMm1h ?? weather.precipitation.snowMm1h;
  const actualTemp = weather.current.tempC;
  const feelsLikeTemp = weather.current.feelsLikeC;
  const feelsDifference =
    actualTemp === null || feelsLikeTemp === null
      ? null
      : (feelsLikeTemp - actualTemp) * (tempUnit === 'F' ? 1.8 : 1);
  const feelsDifferenceLabel =
    actualTemp === null || feelsLikeTemp === null
      ? 'Temperature comparison unavailable'
      : Math.abs(Math.round(feelsDifference ?? 0)) <= 1
        ? `Close to ${formatNullableTemp(actualTemp, tempUnit)} actual`
        : `${feelsDifference! > 0 ? 'Warmer' : 'Cooler'} than ${formatNullableTemp(actualTemp, tempUnit)} actual`;
  const gustScale = getBeaufortScale(weather.wind.gustKmh);
  const pollutants = [
    ['PM2.5', weather.airQuality?.pm25],
    ['PM10', weather.airQuality?.pm10],
  ].filter((entry): entry is [string, number] => entry[1] !== null && entry[1] !== undefined);
  const cloudCover = weather.current.cloudCoverPct;

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DetailCard
          label="Feels like"
          icon={<Cloud size={14} color={colors.textMuted} />}
        >
          <DetailValue>
            {formatNullableTemp(weather.current.feelsLikeC, tempUnit)}
          </DetailValue>
          <DetailNote>{feelsDifferenceLabel}</DetailNote>
          <TemperatureDifferenceMeter difference={feelsDifference} />
          <DetailNote>
            {weather.current.feelsLikeC === null
              ? 'Feels-like temperature unavailable'
              : weather.current.feelsLikeOrigin === 'derived'
                ? 'Calculated from current conditions'
                : weather.current.feelsLikeOrigin === 'forecast'
                  ? 'Forecast estimate'
                  : 'Apparent temperature'}
          </DetailNote>
        </DetailCard>

        <DetailCard
          label="Pressure"
          icon={<Gauge size={14} color={colors.textMuted} />}
        >
          <FormattedMetric
            value={
              weather.current.pressureHpa !== null
                ? `${Math.round(weather.current.pressureHpa)} hPa`
                : '—'
            }
            size={36}
          />
          <PressureGauge pressureHpa={weather.current.pressureHpa} />
          <DetailNote>
            {weather.current.pressureHpa !== null
              ? `Pressure ${weather.current.pressureTrend ?? 'trend unavailable'}`
              : 'Pressure data unavailable'}
          </DetailNote>
        </DetailCard>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DetailCard
          label="Gusts"
          icon={<Wind size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          <FormattedMetric value={formatNullableSpeed(weather.wind.gustKmh, speedUnit)} />
          <DetailNote>{getBeaufortLabel(gustScale)}</DetailNote>
          <SegmentScale value={gustScale} max={12} segments={13} />
          <DetailNote>
            {weather.wind.beaufortScale !== null
              ? `Steady wind: Beaufort ${weather.wind.beaufortScale}`
              : 'Steady wind scale unavailable'}
          </DetailNote>
        </DetailCard>

        <DetailCard
          label="Cloud cover"
          icon={<Cloud size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          <FormattedMetric value={formatNullablePercent(cloudCover)} />
          <DetailNote>{getCloudLabel(cloudCover)}</DetailNote>
          <Meter value={cloudCover} />
          <DetailNote>
            {cloudCover === null
              ? 'Cloud cover unavailable'
              : 'Current sky coverage'}
          </DetailNote>
        </DetailCard>
      </View>

      <SunPathArc
        sunrise={formatClock(weather.sun.sunrise, preferences.timeFormat)}
        sunset={formatClock(weather.sun.sunset, preferences.timeFormat)}
        daylight={formatDaylight(weather.sun.sunrise, weather.sun.sunset)}
        progress={weather.sun.daylightProgress}
        goldenHour={null}
        onPress={onOpenSunMoon}
      />

      <MoonPhaseDisc
        phase={weather.moon.phase}
        illumination={weather.moon.illuminationPct}
        moonrise={formatClock(weather.moon.moonrise, preferences.timeFormat)}
        moonset={formatClock(weather.moon.moonset, preferences.timeFormat)}
        onPress={onOpenSunMoon}
      />

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DetailCard
          label="Rainfall"
          icon={<CloudRain size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          <FormattedMetric
            value={currentRain !== null ? `${currentRain.toFixed(1)} mm` : '—'}
          />
          <DetailNote>
            {currentRain === null
              ? 'Current-hour amount unavailable'
              : weather.precipitation.snowMm1h !== null &&
                  weather.precipitation.rainMm1h === null
                ? 'Current-hour snowfall'
                : 'Current-hour amount'}
          </DetailNote>
          {nextHours.length > 0 ? (
            <RainfallBars data={nextHours} />
          ) : (
            <DetailNote>Hourly precipitation unavailable</DetailNote>
          )}
          <DetailNote>
            {forecastRain !== null
              ? `Next ${nextHours.length}h forecast: ${forecastRain.toFixed(1)} mm`
              : maxPrecipChance !== null
                ? `Next hours: up to ${Math.round(maxPrecipChance)}% chance`
                : 'Forecast precipitation unavailable'}
          </DetailNote>
        </DetailCard>

        <DetailCard
          label="Pollutants"
          icon={<Wind size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          {pollutants.length ? (
            <View style={{ gap: spacing.sm }}>
              {pollutants.map(([label, amount]) => (
                <View key={label} style={{ gap: spacing.xs }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: spacing.xs,
                    }}
                  >
                    <DetailNote>{label}</DetailNote>
                    <FormattedMetric value={`${amount.toFixed(1)} µg/m³`} size={20} />
                  </View>
                  <Meter value={amount} color={colors.aqi.moderate} />
                </View>
              ))}
              <DetailNote>Bar scale: 0–100 µg/m³</DetailNote>
            </View>
          ) : (
            <DetailNote>No particulate readings reported</DetailNote>
          )}
        </DetailCard>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DetailCard
          label="Visibility"
          icon={<Eye size={14} color={colors.textMuted} />}
        >
          <FormattedMetric value={formatNullableDistanceKm(weather.current.visibilityKm)} />
          <DetailNote>{getVisibilityLabel(weather.current.visibilityKm)}</DetailNote>
          <SegmentScale value={weather.current.visibilityKm} max={20} segments={8} />
          <DetailNote>
            {weather.current.visibilityKm === null
              ? 'Horizontal visibility unavailable'
              : 'Current horizontal visibility'}
          </DetailNote>
        </DetailCard>

        <DetailCard
          label="Stargazing"
          icon={<Sparkles size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          <DetailValue>—</DetailValue>
          <DetailNote>
            No stargazing forecast is available for this location.
          </DetailNote>
        </DetailCard>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <DetailCard
          label="Pollen"
          icon={<Flower2 size={14} color={colors.textMuted} />}
          minHeight={190}
        >
          <DetailNote>
            Pollen measurements are not reported by the active weather provider.
          </DetailNote>
        </DetailCard>
        <View style={{ flex: 1 }} />
      </View>
    </View>
  );
}
