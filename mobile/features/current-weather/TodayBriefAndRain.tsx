import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing, typography } from '@/theme';
import type { ClouWeather } from '@/types/weather';
import { formatNullableTemp } from '@/utils/formatters';

interface TodayBriefAndRainProps {
  weather: ClouWeather;
}

function formatHourClock(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return format(parsed, 'h:mm a');
}

export function TodayBriefAndRain({ weather }: TodayBriefAndRainProps) {
  const { tempUnit } = useUnits();
  const next12Hours = weather.hourly.slice(0, 12);

  const rainIndex = next12Hours.findIndex(
    (h) => (h.precipChancePct ?? 0) >= 30 || (h.precipMm ?? 0) > 0,
  );
  const rainHour = rainIndex >= 0 ? next12Hours[rainIndex] : null;
  const maxRainChance = next12Hours.reduce(
    (acc, h) => Math.max(acc, h.precipChancePct ?? 0),
    0,
  );

  const rainTitle = rainHour
    ? `Rain likely from ${formatHourClock(rainHour.timestamp)}`
    : 'No rain expected';

  const rainSubtitle = rainHour
    ? `Peak ${Math.round(maxRainChance)}% chance${rainHour.precipMm ? ` · ${rainHour.precipMm.toFixed(1)} mm` : ''}`
    : 'Dry conditions across the next 12 hours';

  const rainBadge = rainHour
    ? rainIndex === 0
      ? 'Now'
      : `In ${rainIndex} h`
    : 'Dry';

  const eveningHour =
    weather.hourly[Math.min(3, Math.max(0, weather.hourly.length - 1))];
  const eveningTemp = formatNullableTemp(
    eveningHour?.tempC ?? weather.current.tempC,
    tempUnit,
  );
  const eveningClock = eveningHour ? formatHourClock(eveningHour.timestamp) : 'evening';

  const aqiText = weather.airQuality?.category
    ? `Air quality is ${weather.airQuality.category.toLowerCase()}.`
    : '';

  const rainBrief = rainHour
    ? `Watch for rain around ${formatHourClock(rainHour.timestamp)} (${Math.round(rainHour.precipChancePct ?? 0)}% chance).`
    : 'No significant rain is expected over the next 12 hours.';

  const briefParagraph = `${weather.current.conditionLabel}, trending toward ${eveningTemp} by ${eveningClock}. ${rainBrief} ${aqiText}`.trim();

  const chips: string[] = [];
  if (rainHour) {
    chips.push(`Umbrella from ${formatHourClock(rainHour.timestamp)}`);
  } else {
    chips.push(`Feels like ${formatNullableTemp(weather.current.feelsLikeC, tempUnit)}`);
  }

  if ((weather.wind.speedKmh ?? 0) >= 20) {
    chips.push(`Breezy · ${Math.round(weather.wind.speedKmh ?? 0)} km/h`);
  } else if ((weather.current.uvIndex ?? 0) >= 6) {
    chips.push(`UV ${Math.round(weather.current.uvIndex ?? 0)} · Sun protection`);
  } else if (weather.airQuality?.aqi != null && weather.airQuality.category) {
    chips.push(`AQI ${Math.round(weather.airQuality.aqi)} · ${weather.airQuality.category}`);
  } else if (weather.current.humidityPct != null) {
    chips.push(`Humidity ${Math.round(weather.current.humidityPct)}%`);
  }

  return (
    <View style={styles.stack}>
      {/* Next up: Rain */}
      <Card>
        <View style={styles.rainHeader}>
          <View style={styles.rainTitleGroup}>
            <View style={styles.dotOffset}>
              <PointDot size={9} />
            </View>
            <View style={styles.rainTextCol}>
              <Text style={styles.rainTitle}>{rainTitle}</Text>
              <Text style={styles.rainSub}>{rainSubtitle}</Text>
            </View>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{rainBadge}</Text>
          </View>
        </View>

        <View style={styles.barsRow}>
          {next12Hours.map((h, idx) => {
            const pct = Math.max(0, Math.min(100, h.precipChancePct ?? 0));
            const height = pct >= 25 ? Math.max(6, Math.round((pct / 100) * 26)) : 3;
            const barColor =
              pct >= 60
                ? colors.accent
                : pct >= 35
                  ? '#6C97F0'
                  : pct >= 20
                    ? '#A9C4F7'
                    : colors.border;

            return (
              <View key={`${h.timestamp}-${idx}`} style={styles.barSlot}>
                <View style={[styles.bar, { height, backgroundColor: barColor }]} />
              </View>
            );
          })}
        </View>

        <View style={styles.barsLabels}>
          <Text style={styles.barLabel}>Now</Text>
          <Text style={styles.barLabel}>+6 h</Text>
          <Text style={styles.barLabel}>+12 h</Text>
        </View>
      </Card>

      {/* Today in brief */}
      <Card>
        <Text style={styles.overline}>TODAY IN BRIEF</Text>
        <Text style={styles.briefBody}>{briefParagraph}</Text>
        <View style={styles.chipsRow}>
          {chips.slice(0, 2).map((chip) => (
            <View key={chip} style={styles.chip}>
              <Text style={styles.chipText}>{chip}</Text>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  rainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rainTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  dotOffset: {
    marginTop: 5,
  },
  rainTextCol: {
    flex: 1,
    gap: 2,
  },
  rainTitle: {
    fontFamily: typography.fontFamily.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  rainSub: {
    fontFamily: typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  badge: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  badgeText: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: 11,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  barsRow: {
    marginTop: 14,
    height: 28,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  barSlot: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 2,
  },
  barsLabels: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: 10,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  overline: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },
  briefBody: {
    marginTop: 8,
    fontFamily: typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textPrimary,
  },
  chipsRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  chipText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: 12,
    color: colors.textPrimary,
  },
});
