import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Droplets, Sun, Wind } from 'lucide-react-native';
import Svg, { Circle, G, Line, Polygon } from 'react-native-svg';
import { Card } from '@/components/ui/Card';
import { useUnits } from '@/providers/AppProviders';
import { colors, spacing, typography } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { formatNullableTemp } from '@/utils/formatters';

interface TodayBentoGridProps {
  weather: ClouWeather;
  onPressAqi?: () => void;
  onPressUv?: () => void;
}

function getUvLabel(uv: number | null): string {
  if (uv == null) return 'Unavailable';
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very high';
  return 'Extreme';
}

function getHumidityLabel(humidity: number | null): string {
  if (humidity === null) return 'Unavailable';
  if (humidity >= 75) return 'Muggy';
  if (humidity >= 55) return 'Humid';
  if (humidity >= 30) return 'Comfortable';
  return 'Dry';
}

const AQI_BANDS = [
  colors.aqi.good,
  colors.aqi.moderate,
  colors.aqi.sensitive,
  colors.aqi.unhealthy,
  colors.aqi.severe,
];

export function TodayBentoGrid({
  weather,
  onPressAqi,
  onPressUv,
}: TodayBentoGridProps) {
  const { tempUnit, speedUnit } = useUnits();
  const windSpeed =
    weather.wind.speedKmh != null
      ? Math.round(
          speedUnit === 'mph'
            ? weather.wind.speedKmh * 0.621371
            : speedUnit === 'ms'
              ? weather.wind.speedKmh / 3.6
              : weather.wind.speedKmh,
        )
      : null;
  const gustSpeed =
    weather.wind.gustKmh != null
      ? Math.round(
          speedUnit === 'mph'
            ? weather.wind.gustKmh * 0.621371
            : speedUnit === 'ms'
              ? weather.wind.gustKmh / 3.6
              : weather.wind.gustKmh,
        )
      : null;
  const speedUnitLabel =
    speedUnit === 'kmh' ? 'km/h' : speedUnit === 'ms' ? 'm/s' : 'mph';
  const windDegrees = weather.wind.degrees;
  const windCardinal = weather.wind.cardinal ?? '—';

  const aqiValue =
    weather.airQuality?.aqi != null ? Math.round(weather.airQuality.aqi) : null;
  const aqiCategory = weather.airQuality?.category ?? 'Unavailable';
  const aqiPct =
    aqiValue != null ? Math.max(4, Math.min(96, (aqiValue / 250) * 100)) : 0;

  const uvValue =
    weather.current.uvIndex != null ? Math.round(weather.current.uvIndex) : null;
  const uvLabel = getUvLabel(uvValue);
  const dailyUvMaximum = weather.daily[0]?.uvMax ?? null;
  const activeSegments = uvValue != null ? Math.max(0, Math.min(11, uvValue)) : 0;
  const humidity =
    weather.current.humidityPct !== null
      ? Math.max(0, Math.min(100, Math.round(weather.current.humidityPct)))
      : null;
  const humidityLabel = getHumidityLabel(humidity);

  return (
    <View style={styles.grid}>
      {/* Row 1: Wind + Air quality */}
      <View style={styles.row}>
        <Card style={styles.cell}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.headerLabel}>
              <Wind size={14} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.overline}>WIND</Text>
            </View>
          </View>
          <View style={styles.windBody}>
            <Text style={styles.bigMetric}>
              {windSpeed != null ? windSpeed : '—'}
            </Text>
            <Svg width={56} height={56} viewBox="0 0 56 56">
              <Circle
                cx={28}
                cy={28}
                r={23}
                fill="none"
                stroke={colors.border}
                strokeWidth={2}
                strokeDasharray="1.5 8.8"
              />
              {windDegrees !== null ? (
                <G rotation={windDegrees} origin="28, 28">
                  <Line
                    x1={28}
                    y1={42}
                    x2={28}
                    y2={13}
                    stroke={colors.textPrimary}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <Polygon
                    points="28,8 23.5,17 32.5,17"
                    fill={colors.textPrimary}
                  />
                </G>
              ) : null}
              <Circle
                cx={28}
                cy={28}
                r={4}
                fill={colors.surface}
                stroke={colors.highlight}
                strokeWidth={2.2}
              />
            </Svg>
          </View>
          <Text style={styles.metricSub}>
            {speedUnitLabel} from {windCardinal}
          </Text>
          <Text style={styles.metricNote}>
            {gustSpeed != null
              ? `Gusts to ${gustSpeed} ${speedUnitLabel}`
              : 'Gust data unavailable'}
          </Text>
        </Card>

        <Pressable
          style={styles.cellPress}
          onPress={onPressAqi}
          disabled={!onPressAqi}
          accessibilityRole="button"
          accessibilityLabel={`Air quality ${aqiValue ?? 'unavailable'}, ${aqiCategory}`}
          accessibilityHint={onPressAqi ? 'Opens air quality details' : undefined}
        >
          <Card style={styles.cell}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.headerLabel}>
                <Wind size={14} color={colors.textMuted} strokeWidth={2} />
                <Text style={styles.overline}>AIR QUALITY</Text>
              </View>
              {onPressAqi ? (
                <ChevronRight size={14} color={colors.textMuted} />
              ) : null}
            </View>
            <Text style={styles.bigMetric}>
              {aqiValue != null ? aqiValue : '—'}
            </Text>
            <Text style={styles.metricSub}>{aqiCategory}</Text>
            <View style={styles.aqiTrackWrap}>
              <View style={styles.aqiBandsRow}>
                {AQI_BANDS.map((band) => (
                  <View
                    key={band}
                    style={[styles.aqiBand, { backgroundColor: band }]}
                  />
                ))}
              </View>
              {aqiValue != null ? (
                <View style={[styles.aqiMarker, { left: `${aqiPct}%` }]} />
              ) : null}
            </View>
          </Card>
        </Pressable>
      </View>

      {/* Row 2: UV index + Humidity */}
      <View style={styles.row}>
        <Pressable
          style={styles.cellPress}
          onPress={onPressUv}
          disabled={!onPressUv}
          accessibilityRole="button"
          accessibilityLabel={`UV index ${uvValue ?? 'unavailable'}, ${uvLabel}`}
          accessibilityHint={onPressUv ? 'Opens UV index details' : undefined}
        >
          <Card style={styles.cell}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.headerLabel}>
                <Sun size={14} color={colors.textMuted} strokeWidth={2} />
                <Text style={styles.overline}>UV INDEX</Text>
              </View>
              {onPressUv ? (
                <ChevronRight size={14} color={colors.textMuted} />
              ) : null}
            </View>
            <Text style={styles.bigMetric}>
              {uvValue != null ? uvValue : '—'}
            </Text>
            <Text style={styles.metricSub}>{uvLabel}</Text>
            <View style={styles.uvSegmentsRow}>
              {Array.from({ length: 11 }).map((_, idx) => {
                const isActive = idx < activeSegments;
                const isPeak = idx === activeSegments - 1 && activeSegments > 0;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.uvSegment,
                      {
                        backgroundColor: isPeak
                          ? colors.highlight
                          : isActive
                            ? colors.textPrimary
                            : colors.border,
                      },
                    ]}
                  />
                );
              })}
            </View>
            <Text style={styles.metricNote}>
              {dailyUvMaximum !== null
                ? `Forecast peak ${Math.round(dailyUvMaximum)} today`
                : uvValue === null
                  ? 'UV data unavailable'
                  : uvValue >= 3
                    ? 'Sun protection advised'
                    : 'Low solar exposure'}
            </Text>
          </Card>
        </Pressable>

        <Card style={styles.cell}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.headerLabel}>
              <Droplets size={14} color={colors.textMuted} strokeWidth={2} />
              <Text style={styles.overline}>HUMIDITY</Text>
            </View>
          </View>
          <Text style={styles.bigMetric}>
            {humidity ?? '—'}
            {humidity !== null ? (
              <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                {' '}%
              </Text>
            ) : null}
          </Text>
          <Text style={styles.metricSub}>{humidityLabel}</Text>
          <View style={styles.humidityTrack}>
            {humidity !== null ? (
              <View
                style={[
                  styles.humidityFill,
                  { width: `${humidity}%` },
                ]}
              />
            ) : null}
          </View>
          <Text style={styles.metricNote}>
            Dew point {formatNullableTemp(weather.current.dewPointC, tempUnit)}
          </Text>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cellPress: {
    flex: 1,
  },
  cell: {
    flex: 1,
    minHeight: 152,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  headerLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overline: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },
  windBody: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bigMetric: {
    marginTop: 6,
    fontFamily: typography.fontFamily.display,
    fontSize: 48,
    lineHeight: 48,
    color: colors.textPrimary,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
  },
  metricSub: {
    marginTop: 4,
    fontFamily: typography.fontFamily.medium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  metricNote: {
    marginTop: 4,
    fontFamily: typography.fontFamily.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  aqiTrackWrap: {
    marginTop: 12,
    marginBottom: 4,
    height: 12,
    justifyContent: 'center',
    position: 'relative',
  },
  aqiBandsRow: {
    height: 5,
    flexDirection: 'row',
    gap: 2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  aqiBand: {
    flex: 1,
    height: '100%',
  },
  aqiMarker: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderWidth: 2.5,
    borderColor: colors.highlight,
    marginLeft: -5.5,
  },
  uvSegmentsRow: {
    marginTop: 12,
    marginBottom: 4,
    flexDirection: 'row',
    gap: 2,
    height: 6,
  },
  uvSegment: {
    flex: 1,
    borderRadius: 2,
  },
  humidityTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceSecondary,
    overflow: 'hidden',
  },
  humidityFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
});
