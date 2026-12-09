import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SetupHeader } from '@/components/layouts/SetupHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Typography } from '@/components/ui/Typography';
import { usePreferences, useUnits } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

export default function SetupUnitsScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = usePreferences();
  const { formatTemp, formatSpeed } = useUnits();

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
          gap: spacing.xl,
        }}
      >
        <View>
          <SetupHeader step={2} />

          <View style={{ marginTop: spacing.xl, gap: spacing.xs }}>
            <Typography
              variant="heading"
              style={{
                fontSize: 38,
                lineHeight: 42,
                fontWeight: '300',
                letterSpacing: -0.6,
              }}
            >
              Units and format
            </Typography>
            <Typography variant="subtext" color={colors.textSecondary}>
              Change any of these later.
            </Typography>
          </View>

          <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
            <View style={{ gap: 6 }}>
              <Typography variant="overline" color={colors.textMuted}>
                Temperature
              </Typography>
              <SegmentedControl
                value={preferences.tempUnit}
                onChange={(tempUnit) => updatePreferences({ tempUnit })}
                options={[
                  { value: 'C', label: '°C' },
                  { value: 'F', label: '°F' },
                ]}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Typography variant="overline" color={colors.textMuted}>
                Wind
              </Typography>
              <SegmentedControl
                value={preferences.speedUnit}
                onChange={(speedUnit) => updatePreferences({ speedUnit })}
                options={[
                  { value: 'kmh', label: 'km/h' },
                  { value: 'mph', label: 'mph' },
                  { value: 'ms', label: 'm/s' },
                ]}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Typography variant="overline" color={colors.textMuted}>
                Rain
              </Typography>
              <SegmentedControl
                value={preferences.rainUnit}
                onChange={(rainUnit) => updatePreferences({ rainUnit })}
                options={[
                  { value: 'mm', label: 'mm' },
                  { value: 'in', label: 'in' },
                ]}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Typography variant="overline" color={colors.textMuted}>
                Time
              </Typography>
              <SegmentedControl
                value={preferences.timeFormat}
                onChange={(timeFormat) => updatePreferences({ timeFormat })}
                options={[
                  { value: '12h', label: '12-hour' },
                  { value: '24h', label: '24-hour' },
                ]}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Typography variant="overline" color={colors.textMuted}>
                Language
              </Typography>
              <Card
                style={{
                  height: 48,
                  padding: 0,
                  paddingHorizontal: spacing.lg,
                  borderRadius: radius.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="body" style={{ fontWeight: '600' }}>
                  English (India)
                </Typography>
                <Typography variant="subtext" color={colors.textMuted}>
                  Default
                </Typography>
              </Card>
            </View>

            {/* Live preview */}
            <View
              style={{
                marginTop: spacing.xs,
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.lg,
                borderRadius: radius.md,
                backgroundColor: colors.surfaceSecondary,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
              }}
            >
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: '300',
                  color: colors.textPrimary,
                  fontVariant: ['tabular-nums'],
                  width: 60,
                }}
              >
                {formatTemp(31).replace(/°$/, '')}
                <Text style={{ color: colors.highlight }}>°</Text>
              </Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Typography variant="subtext" style={{ fontWeight: '600' }}>
                  Preview · Rain from {preferences.timeFormat === '12h' ? '4:40 pm' : '16:40'}
                </Typography>
                <Typography variant="subtext" color={colors.textSecondary}>
                  Light, {preferences.rainUnit === 'mm' ? '2.4 mm' : '0.09 in'} · wind{' '}
                  {formatSpeed(14)}
                </Typography>
              </View>
            </View>
          </View>
        </View>

        <Button
          title="Continue"
          onPress={() => router.push('/onboarding/notifications')}
          style={{ height: 52 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
