import React from 'react';
import { Linking, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface UpdateRequiredViewProps {
  installedVersion: string;
  requiredVersion: string;
  reason: string;
  storeUrl?: string;
}

export function UpdateRequiredView({
  installedVersion,
  requiredVersion,
  reason,
  storeUrl = 'https://play.google.com/store/apps/details?id=com.dineshkumarv.clou',
}: UpdateRequiredViewProps) {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing['2xl'],
        justifyContent: 'space-between',
      }}
    >
      <View style={{ marginTop: 72 }}>
        <View style={{ gap: spacing.lg, alignItems: 'flex-start' }}>
          <Badge label="Update required" tone="warning" />
          <Typography
            variant="heading"
            style={{
              fontSize: 40,
              lineHeight: 44,
              fontWeight: '300',
              letterSpacing: -0.6,
            }}
          >
            Please update{'\n'}to continue
          </Typography>
          <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
            This version of CLOU can no longer load weather data reliably. Updating takes a moment and keeps your places and settings.
          </Typography>
        </View>

        <Card style={{ marginTop: spacing['2xl'], gap: 6, padding: spacing.xl }}>
          <Typography variant="overline" color={colors.textMuted}>
            Why this is needed
          </Typography>
          <Typography variant="subtext" color={colors.textPrimary}>
            {reason}
          </Typography>
        </Card>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button
          title="Update on Google Play"
          onPress={() => {
            Linking.openURL(storeUrl).catch(() => {});
          }}
          style={{ height: 52 }}
        />
        <Typography
          variant="subtext"
          color={colors.textSecondary}
          style={{ textAlign: 'center' }}
        >
          Installed version {installedVersion} · Required {requiredVersion}
        </Typography>
      </View>
    </SafeAreaView>
  );
}
