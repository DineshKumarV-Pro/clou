import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface AQIScaleBarProps {
  aqi: number;
  category: string;
  pm25: number;
  pm10: number;
}

export function AQIScaleBar({ aqi, category, pm25, pm10 }: AQIScaleBarProps) {
  const pct = Math.max(2, Math.min(98, (aqi / 300) * 100));
  const tone = aqi <= 50 ? 'success' : aqi <= 100 ? 'warning' : 'danger';

  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Typography variant="caption" color={colors.textSecondary}>
            AIR QUALITY INDEX
          </Typography>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
            <Typography variant="heading" style={{ fontSize: 28 }}>
              {aqi}
            </Typography>
            <Badge label={category} tone={tone} />
          </View>
        </View>

        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Typography variant="caption" color={colors.textSecondary}>
            PM2.5 · <Typography variant="caption" style={{ fontWeight: '700' }}>{pm25}</Typography>
          </Typography>
          <Typography variant="caption" color={colors.textSecondary}>
            PM10 · <Typography variant="caption" style={{ fontWeight: '700' }}>{pm10}</Typography>
          </Typography>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg, position: 'relative', justifyContent: 'center' }}>
        <LinearGradient
          colors={['#22C55E', '#EAB308', '#F97316', '#EF4444', '#7E22CE']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            height: 8,
            borderRadius: radius.full,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: `${pct}%`,
            marginLeft: -8,
            width: 16,
            height: 16,
            borderRadius: radius.full,
            backgroundColor: colors.surface,
            borderWidth: 3,
            borderColor: colors.textPrimary,
            elevation: 2,
          }}
        />
      </View>
    </Card>
  );
}
