import React from 'react';
import { View } from 'react-native';

import { ScreenContainer } from '@/components/layouts/ScreenContainer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PointDot } from '@/components/ui/PointDot';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface FirstLoadingViewProps {
  locationName: string;
  onChooseCity: () => void;
}

export function FirstLoadingView({
  locationName,
  onChooseCity,
}: FirstLoadingViewProps) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Top 3px Signal progress bar */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '40%',
          height: 3,
          backgroundColor: colors.accent,
          zIndex: 10,
        }}
      />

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
            <Typography variant="overline" color={colors.highlightText}>
              Loading
            </Typography>
          </View>

          <Typography
            variant="display"
            color={colors.border}
            style={{ fontSize: 96, lineHeight: 100 }}
          >
            —°
          </Typography>

          <View style={{ gap: 4 }}>
            <Typography variant="heading" style={{ fontSize: 22, lineHeight: 28 }}>
              Getting your first forecast
            </Typography>
            <Typography variant="subtext" color={colors.textSecondary}>
              Readings appear as each source answers.
            </Typography>
          </View>

          <Card style={{ paddingVertical: 4, paddingHorizontal: spacing.xl }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Your location
              </Typography>
              <Badge label="Found" tone="success" />
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Current weather and forecast
              </Typography>
              <Badge
                label="Loading"
                tone="neutral"
                icon={<PointDot size={10} strokeWidth={3} />}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: 52,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Rain radar
              </Typography>
              <View
                style={{
                  height: 28,
                  paddingHorizontal: 12,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: colors.textMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="subtext" color={colors.textSecondary} style={{ fontSize: 12, fontWeight: '500' }}>
                  Waiting
                </Typography>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: 52,
              }}
            >
              <Typography variant="body" style={{ fontWeight: '500' }}>
                Air quality
              </Typography>
              <View
                style={{
                  height: 28,
                  paddingHorizontal: 12,
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: colors.textMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="subtext" color={colors.textSecondary} style={{ fontSize: 12, fontWeight: '500' }}>
                  Waiting
                </Typography>
              </View>
            </View>
          </Card>

          <Typography variant="subtext" color={colors.textSecondary}>
            Each reading appears only when it is real. A slow source never holds up the others.
          </Typography>

          <Button
            title="Choose a different city"
            variant="tertiary"
            onPress={onChooseCity}
          />
        </View>
      </ScreenContainer>
    </View>
  );
}
