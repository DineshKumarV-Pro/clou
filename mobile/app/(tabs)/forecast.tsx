import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { RainfallBarChart } from '@/components/charts/RainfallBarChart';
import { TemperatureCurveChart } from '@/components/charts/TemperatureCurveChart';
import { AttributionFooter } from '@/components/layouts/AttributionFooter';
import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { SectionHeader } from '@/components/layouts/SectionHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { Typography } from '@/components/ui/Typography';
import { DailyForecastRow } from '@/features/forecast/DailyForecastRow';
import { HourlyStrip } from '@/features/forecast/HourlyStrip';
import { useWeather } from '@/hooks/useWeather';
import { useActiveLocation } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

type ForecastTab = 'hourly' | 'daily';

export default function ForecastScreen() {
  const [mode, setMode] = useState<ForecastTab>('daily');
  const { activeLocation } = useActiveLocation();

  const { data: weather, isLoading } = useWeather({
    lat: activeLocation.lat,
    lon: activeLocation.lon,
    locationName: activeLocation.name,
    region: activeLocation.region,
    country: activeLocation.country,
  });

  const { weekMin, weekMax } = useMemo(() => {
    const days = weather?.daily ?? [];
    const lows = days.map((d) => d.lowC).filter((v): v is number => v !== null);
    const highs = days.map((d) => d.highC).filter((v): v is number => v !== null);
    return {
      weekMin: lows.length > 0 ? Math.min(...lows) : 15,
      weekMax: highs.length > 0 ? Math.max(...highs) : 35,
    };
  }, [weather?.daily]);

  if (isLoading || !weather) {
    return (
      <ScreenContainer>
        <View style={{ gap: spacing.lg }}>
          <Skeleton width="45%" height={28} />
          <Skeleton height={48} borderRadius={radius.xl} />
          <Skeleton height={90} borderRadius={radius['2xl']} />
          <Skeleton height={90} borderRadius={radius['2xl']} />
          <Skeleton height={90} borderRadius={radius['2xl']} />
        </View>
      </ScreenContainer>
    );
  }

  const horizonCount = weather.daily.length;

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.xl }}>
        <View>
          <Typography variant="heading">Forecast</Typography>
          <Typography variant="caption" color={colors.textSecondary}>
            {weather.location.name} · Hourly & {horizonCount}-day outlook
          </Typography>
        </View>

        <SegmentedControl
          value={mode}
          onChange={setMode}
          options={[
            { value: 'daily', label: `${horizonCount}-Day Outlook` },
            { value: 'hourly', label: 'Hourly Details' },
          ]}
        />

        {mode === 'hourly' ? (
          <View style={{ gap: spacing.lg }}>
            <View>
              <SectionHeader title="Hourly timeline" />
              <HourlyStrip data={weather.hourly} />
            </View>
            <TemperatureCurveChart data={weather.hourly} title="Temperature curve" />
            <RainfallBarChart data={weather.hourly} />
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            <SectionHeader
              title={`${horizonCount}-day forecast`}
              subtitle="Tap any day for rain, wind & UV details"
            />
            {weather.daily.length > 0 ? (
              weather.daily.map((day, idx) => (
                <DailyForecastRow
                  key={`${day.timestamp}-${idx}`}
                  item={day}
                  index={idx}
                  weekMinC={weekMin}
                  weekMaxC={weekMax}
                />
              ))
            ) : (
              <Typography variant="caption" color={colors.textMuted}>
                Multi-day forecast is not available from the active provider.
              </Typography>
            )}
          </View>
        )}

        <AttributionFooter attributions={weather.metadata.attributions} />
      </View>
    </ScreenContainer>
  );
}
