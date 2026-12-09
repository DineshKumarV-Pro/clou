import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Navigation, Search } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SetupHeader } from '@/components/layouts/SetupHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { LocationSearchSheet } from '@/features/locations/LocationSearchSheet';
import { useActiveLocation } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

export default function SetupPlacesScreen() {
  const router = useRouter();
  const {
    activeLocation,
    savedLocations,
    addSavedLocation,
    setActiveLocation,
    refreshGpsLocation,
    gpsPermissionState,
    gpsLoading,
  } = useActiveLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  const gpsHint =
    gpsPermissionState === 'denied'
      ? 'Location permission denied — you can still search and add cities below.'
      : gpsPermissionState === 'services-disabled'
        ? 'Location services are off — turn them on or search a city below.'
        : gpsPermissionState === 'unavailable'
          ? 'GPS unavailable here — search and pick a city below.'
          : 'Detect weather where you are';

  const extraSaved = savedLocations.filter((l) => l.id !== activeLocation.id).slice(0, 3);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.md,
          paddingBottom: spacing['2xl'],
          justifyContent: 'space-between',
          gap: spacing['2xl'],
        }}
      >
        <View>
          <SetupHeader step={1} />

          <View style={{ marginTop: spacing['2xl'], gap: spacing.md }}>
            <Typography
              variant="heading"
              style={{
                fontSize: 38,
                lineHeight: 42,
                fontWeight: '300',
                letterSpacing: -0.6,
              }}
            >
              Your places
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
              Use your current GPS location or add cities you follow. You can change these anytime.
            </Typography>
          </View>

          <View style={{ marginTop: spacing['2xl'], gap: spacing.md }}>
            {/* Default / active location card */}
            <Card
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                padding: spacing.lg,
              }}
            >
              <PointDot />
              <View style={{ flex: 1, gap: 2 }}>
                <Typography variant="body" style={{ fontWeight: '600' }}>
                  {activeLocation.name}
                </Typography>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {[activeLocation.region, activeLocation.country]
                    .filter(Boolean)
                    .join(', ') || 'Default place'}
                </Typography>
              </View>
              <Badge label="Default" tone="neutral" />
            </Card>

            {/* GPS refresh card */}
            <Card
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                padding: spacing.lg,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.lg,
                  backgroundColor: colors.surfaceSecondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Navigation size={18} color={colors.accent} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Typography variant="body" style={{ fontWeight: '600' }}>
                  Current location
                </Typography>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {gpsHint}
                </Typography>
              </View>
              <ScalePressable
                haptic="selection"
                disabled={gpsLoading}
                onPress={async () => {
                  await refreshGpsLocation();
                  if (
                    gpsPermissionState === 'denied' ||
                    gpsPermissionState === 'services-disabled'
                  ) {
                    router.push('/onboarding/location-recovery');
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel="Use GPS location"
                style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' }}
              >
                <Typography
                  variant="subtext"
                  color={colors.accent}
                  style={{ fontWeight: '600', fontSize: 14 }}
                >
                  {gpsLoading ? 'Locating…' : 'Use GPS'}
                </Typography>
              </ScalePressable>
            </Card>

            {/* Additional saved places */}
            {extraSaved.map((loc) => (
              <ScalePressable
                key={loc.id}
                haptic="selection"
                onPress={() => setActiveLocation(loc)}
                accessibilityRole="button"
                accessibilityLabel={`Set ${loc.name} as default`}
              >
                <Card
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    padding: spacing.lg,
                  }}
                >
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: radius.lg,
                      backgroundColor: colors.surfaceSecondary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MapPin size={18} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Typography variant="body" style={{ fontWeight: '600' }}>
                      {loc.name}
                    </Typography>
                    <Typography variant="subtext" color={colors.textSecondary}>
                      {[loc.region, loc.country].filter(Boolean).join(', ')}
                    </Typography>
                  </View>
                  <Typography variant="subtext" color={colors.accent} style={{ fontWeight: '600' }}>
                    Make default
                  </Typography>
                </Card>
              </ScalePressable>
            ))}

            {/* Search trigger */}
            <ScalePressable
              haptic="selection"
              onPress={() => setSearchOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Search city or place"
              style={{
                height: 52,
                borderRadius: radius.xl,
                backgroundColor: colors.surfaceSecondary,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                paddingHorizontal: spacing.lg,
              }}
            >
              <Search size={18} color={colors.textSecondary} />
              <Typography variant="body" color={colors.textSecondary}>
                Search city or place
              </Typography>
            </ScalePressable>
          </View>
        </View>

        <View style={{ gap: spacing.xs }}>
          <Button
            title="Continue"
            onPress={() => router.push('/onboarding/units')}
            style={{ height: 52 }}
          />
          <Button
            title="Skip for now"
            variant="tertiary"
            onPress={() => router.push('/onboarding/units')}
          />
        </View>
      </ScrollView>

      <LocationSearchSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        existingIds={savedLocations.map((l) => l.id)}
        onAddLocation={async (loc) => {
          await addSavedLocation(loc);
          setActiveLocation({ ...loc, sortOrder: 0, createdAtMs: Date.now() });
        }}
      />
    </SafeAreaView>
  );
}
