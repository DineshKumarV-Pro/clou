import React from 'react';
import { Switch, View } from 'react-native';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Typography } from '@/components/ui/Typography';
import { useActiveLocation, usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { savedLocations } = useActiveLocation();
  const { preferences, updatePreferences, setTourStep } = usePreferences();
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScreenContainer>
      <View style={{ gap: spacing.xl }}>
        <View>
          <Typography variant="heading">Settings</Typography>
          <Typography variant="subtext" color={colors.textSecondary}>
            Places, units, alerts & app tour
          </Typography>
        </View>

        {/* Places */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            Places
          </Typography>
          <Card style={{ paddingVertical: 0, paddingHorizontal: spacing.lg }}>
            <ScalePressable
              haptic="selection"
              onPress={() => router.push('/(tabs)/locations')}
              accessibilityRole="button"
              accessibilityLabel="Saved places"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 52,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Saved places
              </Typography>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Typography variant="subtext" color={colors.textSecondary}>
                  {savedLocations.length}
                </Typography>
                <ChevronRight size={16} color={colors.textSecondary} />
              </View>
            </ScalePressable>
          </Card>
        </View>

        {/* Units */}
        <View style={{ gap: spacing.md }}>
          <Typography variant="overline" color={colors.textMuted}>
            Units & format
          </Typography>
          <Card style={{ gap: spacing.md }}>
            <View style={{ gap: 6 }}>
              <Typography variant="subtext" color={colors.textSecondary}>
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
              <Typography variant="subtext" color={colors.textSecondary}>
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
              <Typography variant="subtext" color={colors.textSecondary}>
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
              <Typography variant="subtext" color={colors.textSecondary}>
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
          </Card>
        </View>

        {/* Alerts */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            Alerts
          </Typography>
          <Card style={{ paddingVertical: 4, paddingHorizontal: spacing.lg }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Severe weather alerts
              </Typography>
              <Switch
                value={preferences.alertSevere}
                onValueChange={(alertSevere) => updatePreferences({ alertSevere })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Rain starting soon
              </Typography>
              <Switch
                value={preferences.alertRain}
                onValueChange={(alertRain) => updatePreferences({ alertRain })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 52,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Air quality alerts
              </Typography>
              <Switch
                value={preferences.alertAqi}
                onValueChange={(alertAqi) => updatePreferences({ alertAqi })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.surface}
              />
            </View>
          </Card>
        </View>

        {/* Help & Tour */}
        <View style={{ gap: spacing.sm }}>
          <Typography variant="overline" color={colors.textMuted}>
            About
          </Typography>
          <Card style={{ paddingVertical: 0, paddingHorizontal: spacing.lg }}>
            <ScalePressable
              haptic="selection"
              onPress={() => {
                setTourStep(1);
                router.push('/(tabs)');
              }}
              accessibilityRole="button"
              accessibilityLabel="Replay 30-second tour"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" color={colors.accent} style={{ fontWeight: '600' }}>
                Take a 30-second tour
              </Typography>
              <ChevronRight size={16} color={colors.accent} />
            </ScalePressable>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 48,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Version
              </Typography>
              <Typography variant="subtext" color={colors.textSecondary}>
                {appVersion}
              </Typography>
            </View>
          </Card>
        </View>
      </View>
    </ScreenContainer>
  );
}
