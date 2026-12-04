import React from 'react';
import { View } from 'react-native';

import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { colors, spacing } from '@/theme';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
      }}
    >
      <View style={{ flex: 1 }}>
        <Typography variant="title" style={{ fontSize: 18 }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="caption" color={colors.textMuted}>
            {subtitle}
          </Typography>
        ) : null}
      </View>

      {actionLabel && onActionPress ? (
        <ScalePressable
          haptic="selection"
          onPress={onActionPress}
          style={{
            minHeight: 36,
            paddingHorizontal: 10,
            justifyContent: 'center',
          }}
        >
          <Typography
            variant="caption"
            color={colors.accent}
            style={{ fontWeight: '600' }}
          >
            {actionLabel}
          </Typography>
        </ScalePressable>
      ) : null}
    </View>
  );
}
