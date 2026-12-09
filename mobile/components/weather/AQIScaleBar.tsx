import React from 'react';
import { View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface AQIScaleBarProps {
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
}

const AQI_LEVELS = [
  { label: 'Good', color: colors.aqi.good },
  { label: 'Moderate', color: colors.aqi.moderate },
  { label: 'Sensitive', color: colors.aqi.sensitive },
  { label: 'Unhealthy', color: colors.aqi.unhealthy },
  { label: 'Severe', color: colors.aqi.severe },
] as const;

function getSegmentIndex(aqi: number): number {
  if (aqi <= 50) return 0;
  if (aqi <= 100) return 1;
  if (aqi <= 150) return 2;
  if (aqi <= 200) return 3;
  return 4;
}

export function AQIScaleBar({ aqi, category, pm25, pm10 }: AQIScaleBarProps) {
  const pct = Math.max(4, Math.min(96, (aqi / 250) * 100));
  const activeIdx = getSegmentIndex(aqi);
  const tone = aqi <= 50 ? 'success' : aqi <= 100 ? 'warning' : 'danger';

  return (
    <Card accessibilityLabel={`Air quality index ${aqi}, ${category}. PM2.5 ${pm25}, PM10 ${pm10}`}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: spacing.md,
        }}
      >
        <View>
          <Typography variant="overline" color={colors.textMuted}>
            Air quality
          </Typography>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 }}>
            <Typography
              variant="heading"
              style={{
                fontSize: 44,
                lineHeight: 46,
                fontWeight: '300',
                fontVariant: ['tabular-nums'],
              }}
            >
              {aqi}
            </Typography>
            <Badge label={category} tone={tone} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View
            style={{
              backgroundColor: colors.surfaceSecondary,
              borderRadius: 12,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Typography variant="overline" color={colors.textMuted} style={{ fontSize: 10 }}>
              PM2.5
            </Typography>
            <Typography
              variant="body"
              style={{ fontWeight: '600', fontVariant: ['tabular-nums'] }}
            >
              {pm25}
            </Typography>
          </View>
          <View
            style={{
              backgroundColor: colors.surfaceSecondary,
              borderRadius: 12,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Typography variant="overline" color={colors.textMuted} style={{ fontSize: 10 }}>
              PM10
            </Typography>
            <Typography
              variant="body"
              style={{ fontWeight: '600', fontVariant: ['tabular-nums'] }}
            >
              {pm10}
            </Typography>
          </View>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg, position: 'relative', justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 3, height: 8 }}>
          {AQI_LEVELS.map((lvl, idx) => (
            <View
              key={lvl.label}
              style={{
                flex: 1,
                borderRadius: 4,
                backgroundColor:
                  idx === activeIdx ? lvl.color : colors.surfaceSecondary,
              }}
            />
          ))}
        </View>

        <PointDot
          style={{
            position: 'absolute',
            left: `${pct}%`,
            marginLeft: -7,
          }}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: spacing.sm,
        }}
      >
        {AQI_LEVELS.map((lvl, idx) => (
          <Typography
            key={lvl.label}
            variant="subtext"
            color={idx === activeIdx ? colors.textPrimary : colors.textMuted}
            style={{
              fontSize: 11,
              fontWeight: idx === activeIdx ? '600' : '400',
            }}
          >
            {lvl.label}
          </Typography>
        ))}
      </View>
    </Card>
  );
}
