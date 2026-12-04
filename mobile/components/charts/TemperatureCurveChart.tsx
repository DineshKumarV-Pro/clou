import React, { useState } from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { LineChart } from 'react-native-gifted-charts';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import type { ClouHourlyItem } from '@/types/weather';
import { celsiusToFahrenheit } from '@/utils/weatherMath';

interface TemperatureCurveChartProps {
  data: ClouHourlyItem[];
  title?: string;
}

export function TemperatureCurveChart({
  data,
  title = "Today's temperature",
}: TemperatureCurveChartProps) {
  const [chartWidth, setChartWidth] = useState(280);
  const { tempUnit } = useUnits();

  const validSlots = data.filter((item) => item.tempC !== null).slice(0, 8);
  if (validSlots.length < 2) {
    return (
      <Card>
        <Typography variant="title" style={{ fontSize: 17 }}>
          {title}
        </Typography>
        <Typography variant="caption" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
          Hourly temperature curve unavailable for this location.
        </Typography>
      </Card>
    );
  }

  const points = validSlots.map((item, idx) => {
    const raw = item.tempC as number;
    const value = Math.round(tempUnit === 'C' ? raw : celsiusToFahrenheit(raw));
    const parsed = new Date(item.timestamp);
    const label =
      idx === 0
        ? 'Now'
        : Number.isNaN(parsed.getTime())
          ? ''
          : format(parsed, 'ha').toLowerCase();

    return {
      value,
      label,
      dataPointText: `${value}°`,
    };
  });

  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: spacing.md,
        }}
      >
        <Typography variant="title" style={{ fontSize: 17 }}>
          {title}
        </Typography>
        <Typography variant="caption" color={colors.textMuted}>
          {minVal}° – {maxVal}°{tempUnit}
        </Typography>
      </View>

      <View
        onLayout={(e) => {
          const w = Math.max(220, e.nativeEvent.layout.width - 12);
          setChartWidth(w);
        }}
      >
        <LineChart
          data={points}
          curved
          areaChart
          height={155}
          width={chartWidth}
          spacing={Math.max(40, Math.floor((chartWidth - 36) / Math.max(1, points.length - 1)))}
          initialSpacing={16}
          color={colors.chart.temperature}
          thickness={3}
          startFillColor={colors.chart.temperature}
          endFillColor={colors.surface}
          startOpacity={0.22}
          endOpacity={0.02}
          hideDataPoints={false}
          dataPointsColor={colors.chart.temperature}
          dataPointsRadius={4}
          textColor1={colors.textPrimary}
          textShiftY={-8}
          textShiftX={-4}
          textFontSize={11}
          yAxisOffset={Math.max(0, minVal - 4)}
          maxValue={Math.max(5, maxVal - Math.max(0, minVal - 4) + 5)}
          noOfSections={3}
          hideYAxisText
          yAxisThickness={0}
          xAxisThickness={1}
          xAxisColor={colors.border}
          rulesColor={colors.surfaceSecondary}
          xAxisLabelTextStyle={{
            color: colors.textSecondary,
            fontSize: 11,
          }}
          pointerConfig={{
            pointerStripHeight: 140,
            pointerStripColor: colors.border,
            pointerStripWidth: 1.5,
            pointerColor: colors.chart.temperature,
            radius: 5,
            pointerLabelWidth: 72,
            pointerLabelHeight: 36,
            activatePointersOnLongPress: false,
            autoAdjustPointerLabelPosition: true,
            pointerLabelComponent: (items: { value: number }[]) => {
              const first = items[0];
              if (!first) return null;
              return (
                <View
                  style={{
                    backgroundColor: colors.textPrimary,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: radius.md,
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="caption"
                    color={colors.textInverse}
                    style={{ fontSize: 11, fontWeight: '700' }}
                  >
                    {first.value}°{tempUnit}
                  </Typography>
                </View>
              );
            },
          }}
          isAnimated
        />
      </View>
    </Card>
  );
}
