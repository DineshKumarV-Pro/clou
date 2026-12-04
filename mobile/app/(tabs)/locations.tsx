import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Navigation, Plus } from 'lucide-react-native';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { LocationSearchSheet } from '@/features/locations/LocationSearchSheet';
import { SavedLocationCard } from '@/features/locations/SavedLocationCard';
import { useActiveLocation } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

export default function LocationsScreen() {
  const router = useRouter();
  const {
    savedLocations,
    activeLocation,
    setActiveLocation,
    addSavedLocation,
    deleteSavedLocation,
    refreshGpsLocation,
    gpsLoading,
  } = useActiveLocation();

  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.lg }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View>
            <Typography variant="heading">Locations</Typography>
            <Typography variant="caption" color={colors.textSecondary}>
              {savedLocations.length} saved cities
            </Typography>
          </View>

          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <ScalePressable
              haptic="light"
              disabled={gpsLoading}
              onPress={() => {
                refreshGpsLocation();
              }}
              accessibilityLabel="Use current GPS location"
              style={{
                width: 44,
                height: 44,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: gpsLoading ? 0.5 : 1,
              }}
            >
              <Navigation size={18} color={colors.accent} />
            </ScalePressable>

            <ScalePressable
              haptic="light"
              onPress={() => setSearchOpen(true)}
              accessibilityLabel="Add city"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                minHeight: 44,
                paddingHorizontal: 14,
                borderRadius: radius.full,
                backgroundColor: colors.accent,
              }}
            >
              <Plus size={18} color={colors.textInverse} />
              <Typography variant="caption" color={colors.textInverse} style={{ fontWeight: '700' }}>
                Add city
              </Typography>
            </ScalePressable>
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          {savedLocations.map((loc) => (
            <SavedLocationCard
              key={loc.id}
              location={loc}
              isActive={loc.id === activeLocation.id}
              onSelect={(selected) => {
                setActiveLocation(selected);
                router.push('/(tabs)');
              }}
              onRemove={(id) => {
                deleteSavedLocation(id);
              }}
            />
          ))}
        </View>
      </View>

      <LocationSearchSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        existingIds={savedLocations.map((l) => l.id)}
        onAddLocation={(loc) => {
          addSavedLocation(loc);
        }}
      />
    </ScreenContainer>
  );
}
