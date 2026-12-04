import React from 'react';
import { Linking, View } from 'react-native';

import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';
import type { ClouAttribution } from '@/types/weather';

interface AttributionFooterProps {
  attributions: ClouAttribution[];
  lastUpdatedLabel?: string;
}

export function AttributionFooter({
  attributions,
  lastUpdatedLabel,
}: AttributionFooterProps) {
  if (attributions.length === 0) return null;

  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: spacing.lg,
        gap: 4,
      }}
    >
      {lastUpdatedLabel ? (
        <Typography variant="caption" color={colors.textMuted} style={{ fontSize: 11 }}>
          {lastUpdatedLabel}
        </Typography>
      ) : null}

      {attributions.map((attr) => {
        const content = (
          <Typography
            variant="caption"
            color={attr.url ? colors.accent : colors.textMuted}
            style={{ fontSize: 11, textAlign: 'center' }}
          >
            {attr.text}
          </Typography>
        );

        if (attr.url) {
          return (
            <ScalePressable
              key={attr.provider}
              haptic="none"
              onPress={() => {
                if (attr.url) Linking.openURL(attr.url).catch(() => {});
              }}
            >
              {content}
            </ScalePressable>
          );
        }

        return <View key={attr.provider}>{content}</View>;
      })}
    </View>
  );
}
