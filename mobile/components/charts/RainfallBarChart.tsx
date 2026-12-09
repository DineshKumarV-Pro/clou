import React, { useState } from 'react';
import { View } from 'react-native';
import { format } from 'date-fns';
import { BarChart } from 'react-native-gifted-charts';

import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';
import type { ClouHourlyItem } from '@/types/weather';

interface RainfallBarChartProps {
  data: ClouHourlyItem[];
}

export function RainfallBarChart({ data }: RainfallBarChartProps) {
  const [chartWidth, setChartWidth] = useState(280);

  const slots = data.slice(0, 8);
  const hasAnyProb = slots.some((s) => s.precipChancePct !== null);
  if (!hasAnyProb) {
    return (
      <Card>
        <Typography variant="title" style={{ fontSize: 17 }}>
          Precipitation chance
        </Typography>
        <Typography variant="caption" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
          Hourly precipitation probability is not provided by the active weather source.
        </Typography>
      </Card>
    );
  }

  const bars = slots.map((item, idx) => {
    const val = item.precipChancePct ?? 0;
    const parsed = new Date(item.timestamp);
    const label =
      idx === 0
        ? 'Now'
        : Number.isNaN(parsed.getTime())
          ? ''
          : format(parsed, 'ha').toLowerCase();

    return {
      value: val,
      label,
      frontColor: val >= 50 ? colors.accent : 'rgba(37, 99, 235, 0.35)',
    };
  });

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
        <Typography variant="overline" color={colors.textMuted}>
          Precipitation chance
        </Typography>
        <Typography variant="subtext" color={colors.accent} style={{ fontWeight: '600' }}>
          Hourly %
        </Typography>
      </View>

      <View
        onLayout={(e) => {
          setChartWidth(Math.max(220, e.nativeEvent.layout.width - 12));
        }}
      >
        <BarChart
          data={bars}
          width={chartWidth}
          height={130}
          barWidth={18}
          spacing={Math.max(16, Math.floor((chartWidth - 200) / Math.max(1, bars.length)))}
          roundedTop
          roundedBottom
          maxValue={100}
          noOfSections={2}
          yAxisThickness={0}
          xAxisThickness={1}
          xAxisColor={colors.border}
          rulesColor={colors.surfaceSecondary}
          yAxisTextStyle={{ color: colors.textMuted, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: colors.textSecondary, fontSize: 10 }}
          isAnimated
        />
      </View>
    </Card>
  );
}
