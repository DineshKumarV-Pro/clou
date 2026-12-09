import React, { useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SetupHeader } from '@/components/layouts/SetupHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

interface AlertToggleRowProps {
  title: string;
  description: string;
  value: boolean;
  onChange: (next: boolean) => void;
}

function AlertToggleRow({
  title,
  description,
  value,
  onChange,
}: AlertToggleRowProps) {
  return (
    <ScalePressable
      haptic="selection"
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={`${title}, ${value ? 'on' : 'off'}`}
    >
      <Card
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          padding: spacing.lg,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Typography variant="body" style={{ fontWeight: '600' }}>
              {title}
            </Typography>
            <Typography
              variant="subtext"
              color={value ? colors.accent : colors.textMuted}
              style={{ fontWeight: '600', fontSize: 12 }}
            >
              {value ? 'On' : 'Off'}
            </Typography>
          </View>
          <Typography variant="subtext" color={colors.textSecondary}>
            {description}
          </Typography>
        </View>
        <Switch
          value={value}
          onValueChange={onChange}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={colors.surface}
        />
      </Card>
    </ScalePressable>
  );
}

export default function SetupNotificationsScreen() {
  const router = useRouter();
  const { preferences, updatePreferences } = usePreferences();
  const [requesting, setRequesting] = useState(false);

  const finishOnboarding = () => {
    router.push('/onboarding/complete');
  };

  const handleAllowAlerts = async () => {
    setRequesting(true);
    try {
      await Notifications.requestPermissionsAsync();
    } catch {
      // Permission prompt unavailable on simulator/web; alerts remain visible in-app
    } finally {
      setRequesting(false);
    }
    finishOnboarding();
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
          <SetupHeader step={3} />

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
              Alerts only when{'\n'}they matter
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
              Choose what CLOU may notify you about. You can change these anytime.
            </Typography>
          </View>

          <View style={{ marginTop: spacing['2xl'], gap: spacing.md }}>
            <AlertToggleRow
              title="Severe weather"
              description="Official warnings for your places. Recommended."
              value={preferences.alertSevere}
              onChange={(alertSevere) => updatePreferences({ alertSevere })}
            />
            <AlertToggleRow
              title="Rain starting soon"
              description="A short notice before rain reaches you."
              value={preferences.alertRain}
              onChange={(alertRain) => updatePreferences({ alertRain })}
            />
            <AlertToggleRow
              title="Air quality"
              description="When air becomes unhealthy where you are."
              value={preferences.alertAqi}
              onChange={(alertAqi) => updatePreferences({ alertAqi })}
            />
          </View>

          <Typography
            variant="subtext"
            color={colors.textSecondary}
            style={{ marginTop: spacing.lg }}
          >
            Android asks for notification permission next. Without it, alerts appear only inside CLOU.
          </Typography>
        </View>

        <View style={{ gap: spacing.xs }}>
          <Button
            title="Allow alerts"
            loading={requesting}
            onPress={handleAllowAlerts}
            style={{ height: 52 }}
          />
          <Button
            title="Not now"
            variant="tertiary"
            onPress={finishOnboarding}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
