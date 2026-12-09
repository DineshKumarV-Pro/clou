import React from 'react';
import { View } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import type { SavedLocationRecord } from '@/database/locationsRepo';
import { useWeather } from '@/hooks/useWeather';
import { useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';
import { formatNullableTemp } from '@/utils/formatters';

interface SavedLocationCardProps {
  location: SavedLocationRecord;
  isActive?: boolean;
  onSelect: (location: SavedLocationRecord) => void;
  onRemove?: (id: string) => void;
}

export function SavedLocationCard({
  location,
  isActive = false,
  onSelect,
  onRemove,
}: SavedLocationCardProps) {
  const { tempUnit } = useUnits();
  const { data: weather } = useWeather({
    lat: location.lat,
    lon: location.lon,
    locationName: location.name,
    region: location.region,
    country: location.country,
  });

  return (
    <ScalePressable
      onPress={() => onSelect(location)}
      accessibilityRole="button"
      accessibilityLabel={`${location.name}, ${weather ? formatNullableTemp(weather.current.tempC, tempUnit) : ''}`}
    >
      <Card
        style={{
          borderWidth: isActive ? 1.5 : 1,
          borderColor: isActive ? colors.accent : colors.border,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Typography variant="title" style={{ fontSize: 18 }}>
                {location.name}
              </Typography>
              {location.isCurrent ? (
                <Badge
                  label="Current"
                  tone="neutral"
                  icon={<PointDot size={8} strokeWidth={2.5} />}
                />
              ) : null}
            </View>

            <Typography variant="subtext" color={colors.textSecondary}>
              {[location.region, location.country].filter(Boolean).join(', ')}
            </Typography>
            <Typography variant="subtext" color={colors.textMuted}>
              {weather
                ? `${weather.current.conditionLabel} · H ${formatNullableTemp(weather.current.highC, tempUnit)} · L ${formatNullableTemp(weather.current.lowC, tempUnit)}`
                : `${location.lat.toFixed(2)}, ${location.lon.toFixed(2)}`}
            </Typography>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Typography
              variant="heading"
              style={{
                fontSize: 32,
                fontWeight: '300',
                fontVariant: ['tabular-nums'],
              }}
            >
              {weather ? formatNullableTemp(weather.current.tempC, tempUnit) : '—'}
            </Typography>

            {!location.isCurrent && onRemove ? (
              <ScalePressable
                haptic="light"
                onPress={() => onRemove(location.id)}
                accessibilityLabel={`Remove ${location.name}`}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: radius.full,
                  backgroundColor: colors.surfaceSecondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Trash2 size={16} color={colors.textSecondary} />
              </ScalePressable>
            ) : null}
          </View>
        </View>
      </Card>
    </ScalePressable>
  );
}
