import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface OfflineFirstViewProps {
  locationName: string;
  onRetry: () => void;
}

export function OfflineFirstView({
  locationName,
  onRetry,
}: OfflineFirstViewProps) {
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
          <Typography variant="overline" color={colors.textMuted}>
            {locationName}
          </Typography>
          <Badge label="Offline" tone="offline" />
        </View>

        <Card style={{ padding: spacing['2xl'], gap: spacing.lg, alignItems: 'flex-start' }}>
          <Svg width={56} height={56} viewBox="0 0 56 56">
            <Circle
              cx={28}
              cy={28}
              r={23}
              fill="none"
              stroke={colors.textMuted}
              strokeWidth={3}
              strokeDasharray="1.5 4.52"
            />
            <Circle
              cx={28}
              cy={28}
              r={8}
              fill={colors.surface}
              stroke={colors.textMuted}
              strokeWidth={4}
            />
          </Svg>

          <Typography
            variant="heading"
            style={{ fontSize: 34, lineHeight: 38, fontWeight: '300' }}
          >
            No weather yet
          </Typography>

          <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
            CLOU is opening for the first time and your phone is offline, so there is no saved forecast to show. Nothing here is estimated.
          </Typography>

          <Typography variant="subtext" color={colors.textSecondary}>
            Your setup choices are saved on this phone. The forecast loads as soon as a connection is back.
          </Typography>

          <Button
            title="Try again"
            onPress={onRetry}
            style={{ width: '100%', height: 52 }}
          />
        </Card>

        <View
          style={{
            padding: spacing.lg,
            borderRadius: radius.md,
            backgroundColor: colors.surfaceSecondary,
            gap: 6,
          }}
        >
          <Typography variant="overline" color={colors.textMuted}>
            While you wait
          </Typography>
          <Typography variant="subtext" color={colors.textPrimary}>
            Check mobile data or Wi-Fi, and that airplane mode is off.
          </Typography>
        </View>
      </View>
    </ScreenContainer>
  );
}
