import React from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useActiveLocation, usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

export default function SetupCompleteScreen() {
  const router = useRouter();
  const { activeLocation } = useActiveLocation();
  const { preferences, completeOnboarding, setTourStep } = usePreferences();

  const speedLabel =
    preferences.speedUnit === 'ms'
      ? 'm/s'
      : preferences.speedUnit === 'mph'
        ? 'mph'
        : 'km/h';
  const unitsSummary = `${preferences.tempUnit === 'C' ? '°C' : '°F'} · ${speedLabel} · ${preferences.rainUnit} · ${preferences.timeFormat === '12h' ? '12-hour' : '24-hour'}`;

  const enabledAlerts = [
    preferences.alertSevere ? 'Severe weather' : null,
    preferences.alertRain ? 'rain' : null,
    preferences.alertAqi ? 'air quality' : null,
  ].filter(Boolean);
  const alertsSummary =
    enabledAlerts.length > 0 ? enabledAlerts.join(', ') : 'In-app alerts only';

  const openApp = (startTour = false) => {
    completeOnboarding();
    setTourStep(startTour ? 1 : 0);
    router.replace('/(tabs)');
  };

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
          <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
            <Typography variant="overline" color={colors.textMuted}>
              Setup · 3 of 3 done
            </Typography>
            <View style={{ flexDirection: 'row', gap: 4, height: 6 }}>
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.accent }} />
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.accent }} />
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.accent }} />
            </View>
          </View>

          <View style={{ marginTop: spacing['2xl'], gap: spacing.md, alignItems: 'flex-start' }}>
            <Svg width={64} height={64} viewBox="0 0 64 64">
              <Circle
                cx={32}
                cy={32}
                r={27}
                fill="none"
                stroke={colors.accent}
                strokeWidth={3}
              />
              <Circle
                cx={32}
                cy={32}
                r={9}
                fill={colors.surface}
                stroke={colors.highlight}
                strokeWidth={5}
              />
            </Svg>

            <Typography
              variant="heading"
              style={{
                fontSize: 40,
                lineHeight: 44,
                fontWeight: '300',
                letterSpacing: -0.8,
              }}
            >
              CLOU is ready
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
              This is what you chose. Change any of it later in Settings.
            </Typography>
          </View>

          <Card style={{ marginTop: spacing['2xl'], paddingVertical: 4, paddingHorizontal: spacing.xl }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 62,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Typography variant="overline" color={colors.textMuted}>
                  Place
                </Typography>
                <Typography variant="body" style={{ fontWeight: '500' }}>
                  {activeLocation.name}
                </Typography>
              </View>
              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/onboarding/places')}
                style={{ minHeight: 44, paddingHorizontal: 4, justifyContent: 'center' }}
              >
                <Typography variant="subtext" color={colors.accent} style={{ fontWeight: '600', fontSize: 14 }}>
                  Change
                </Typography>
              </ScalePressable>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 62,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Typography variant="overline" color={colors.textMuted}>
                  Units
                </Typography>
                <Typography variant="body" style={{ fontWeight: '500' }}>
                  {unitsSummary}
                </Typography>
              </View>
              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/onboarding/units')}
                style={{ minHeight: 44, paddingHorizontal: 4, justifyContent: 'center' }}
              >
                <Typography variant="subtext" color={colors.accent} style={{ fontWeight: '600', fontSize: 14 }}>
                  Change
                </Typography>
              </ScalePressable>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 62,
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Typography variant="overline" color={colors.textMuted}>
                  Alerts
                </Typography>
                <Typography variant="body" style={{ fontWeight: '500', textTransform: 'capitalize' }}>
                  {alertsSummary}
                </Typography>
              </View>
              <ScalePressable
                haptic="selection"
                onPress={() => router.push('/onboarding/notifications')}
                style={{ minHeight: 44, paddingHorizontal: 4, justifyContent: 'center' }}
              >
                <Typography variant="subtext" color={colors.accent} style={{ fontWeight: '600', fontSize: 14 }}>
                  Change
                </Typography>
              </ScalePressable>
            </View>
          </Card>
        </View>

        <View style={{ gap: spacing.xs }}>
          <Button
            title="Open CLOU"
            onPress={() => openApp(false)}
            style={{ height: 52 }}
          />
          <Button
            title="Take a 30-second tour"
            variant="tertiary"
            onPress={() => openApp(true)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
