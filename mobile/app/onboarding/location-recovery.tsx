import React from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

const ANDROID_STEPS = [
  { num: '01', text: 'Open CLOU’s app settings.' },
  { num: '02', text: 'Choose Permissions, then Location.' },
  { num: '03', text: 'Select Allow only while using the app.' },
] as const;

export default function LocationPermissionRecoveryScreen() {
  const router = useRouter();
  const { completeOnboarding } = usePreferences();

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
          {/* Header */}
          <View style={{ gap: spacing.md }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography variant="overline" color={colors.textMuted}>
                Setup · 1 of 3 · Location
              </Typography>
              <ScalePressable
                haptic="selection"
                onPress={() => {
                  completeOnboarding();
                  router.replace('/(tabs)');
                }}
                accessibilityRole="button"
                accessibilityLabel="Skip setup"
                style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' }}
              >
                <Typography
                  variant="subtext"
                  color={colors.accent}
                  style={{ fontWeight: '600', fontSize: 14 }}
                >
                  Skip
                </Typography>
              </ScalePressable>
            </View>

            <View style={{ flexDirection: 'row', gap: 4, height: 6 }}>
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.accent }} />
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.surfaceSecondary }} />
              <View style={{ flex: 1, borderRadius: 3, backgroundColor: colors.surfaceSecondary }} />
            </View>
          </View>

          {/* Status & Headline */}
          <View style={{ marginTop: spacing['2xl'], gap: spacing.md, alignItems: 'flex-start' }}>
            <Badge label="Location is off" tone="warning" />
            <Typography
              variant="heading"
              style={{
                fontSize: 38,
                lineHeight: 42,
                fontWeight: '300',
                letterSpacing: -0.6,
              }}
            >
              CLOU can’t see{'\n'}where you are
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
              Without location, CLOU can’t show weather for your area. You can turn it on, or pick a city yourself.
            </Typography>
          </View>

          {/* Android instructions */}
          <Card style={{ marginTop: spacing['2xl'], gap: spacing.md, padding: spacing.xl }}>
            <Typography variant="overline" color={colors.textMuted}>
              Turn it on in Android
            </Typography>
            {ANDROID_STEPS.map((step) => (
              <View
                key={step.num}
                style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}
              >
                <Typography
                  variant="overline"
                  color={colors.highlightText}
                  style={{ width: 22 }}
                >
                  {step.num}
                </Typography>
                <Typography variant="body" style={{ flex: 1 }}>
                  {step.text}
                </Typography>
              </View>
            ))}
          </Card>

          <Typography
            variant="subtext"
            color={colors.textSecondary}
            style={{ marginTop: spacing.md }}
          >
            Android may not show the permission prompt again after it has been declined twice, so these steps are needed.
          </Typography>
        </View>

        <View style={{ gap: spacing.xs }}>
          <Button
            title="Open app settings"
            onPress={() => {
              Linking.openSettings().catch(() => {});
            }}
            style={{ height: 52 }}
          />
          <Button
            title="Choose a city instead"
            variant="tertiary"
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/onboarding/places');
              }
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
