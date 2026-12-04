import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, TextInput, View } from 'react-native';
import { Plus, Search } from 'lucide-react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import type { SavedLocationRecord } from '@/database/locationsRepo';
import { getGatewayBaseUrl } from '@/services/weather/gatewayClient';
import { searchLocationsViaGateway } from '@/services/weather/providers/geoapify/client';
import { colors, radius, spacing } from '@/theme';

const PRESET_CITIES: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>[] = [
  {
    id: 'city-nyc',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    lat: 40.7128,
    lon: -74.006,
    isCurrent: false,
  },
  {
    id: 'city-syd',
    name: 'Sydney',
    region: 'New South Wales',
    country: 'Australia',
    lat: -33.8688,
    lon: 151.2093,
    isCurrent: false,
  },
  {
    id: 'city-par',
    name: 'Paris',
    region: 'Île-de-France',
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    isCurrent: false,
  },
  {
    id: 'city-del',
    name: 'New Delhi',
    region: 'Delhi',
    country: 'India',
    lat: 28.6139,
    lon: 77.209,
    isCurrent: false,
  },
];

interface LocationSearchSheetProps {
  visible: boolean;
  onClose: () => void;
  existingIds: string[];
  onAddLocation: (
    location: Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>
  ) => void;
}

export function LocationSearchSheet({
  visible,
  onClose,
  existingIds,
  onAddLocation,
}: LocationSearchSheetProps) {
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<
    Omit<SavedLocationRecord, 'sortOrder' | 'createdAtMs'>[]
  >([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || !getGatewayBaseUrl()) {
      setRemoteResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchLocationsViaGateway(trimmed);
        if (!cancelled) {
          setRemoteResults(
            res.map((item) => ({
              id: item.id,
              name: item.name,
              region: item.region,
              country: item.country,
              lat: item.lat,
              lon: item.lon,
              isCurrent: false,
            }))
          );
        }
      } catch {
        if (!cancelled) setRemoteResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const results = useMemo(() => {
    if (remoteResults.length > 0) {
      return remoteResults.filter((c) => !existingIds.includes(c.id));
    }
    const q = query.trim().toLowerCase();
    return PRESET_CITIES.filter(
      (c) =>
        !existingIds.includes(c.id) &&
        (q.length === 0 ||
          c.name.toLowerCase().includes(q) ||
          (c.country ?? '').toLowerCase().includes(q))
    );
  }, [query, existingIds, remoteResults]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Add a city">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          backgroundColor: colors.surfaceSecondary,
          borderRadius: radius.xl,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: spacing.md,
          minHeight: 48,
          marginBottom: spacing.md,
        }}
      >
        <Search size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search city or country..."
          placeholderTextColor={colors.textMuted}
          style={{
            flex: 1,
            fontSize: 15,
            color: colors.textPrimary,
            paddingVertical: 10,
          }}
        />
        {searching ? <ActivityIndicator size="small" color={colors.accent} /> : null}
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        style={{ maxHeight: 280 }}
        ItemSeparatorComponent={() => (
          <View style={{ height: 1, backgroundColor: colors.border }} />
        )}
        ListEmptyComponent={
          <Typography
            variant="caption"
            color={colors.textMuted}
            style={{ textAlign: 'center', paddingVertical: spacing['2xl'] }}
          >
            {searching ? 'Searching...' : 'No matching cities available.'}
          </Typography>
        }
        renderItem={({ item }) => (
          <ScalePressable
            haptic="selection"
            onPress={() => {
              onAddLocation(item);
              setQuery('');
              onClose();
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingVertical: spacing.md,
              minHeight: 52,
            }}
          >
            <View>
              <Typography variant="body" style={{ fontWeight: '600' }}>
                {item.name}
              </Typography>
              <Typography variant="caption" color={colors.textSecondary}>
                {[item.region, item.country].filter(Boolean).join(', ')}
              </Typography>
            </View>
            <Plus size={18} color={colors.accent} />
          </ScalePressable>
        )}
      />
    </BottomSheet>
  );
}
