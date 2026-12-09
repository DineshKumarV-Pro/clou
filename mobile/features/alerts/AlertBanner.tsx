import React, { useState } from 'react';
import { View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { PointDot } from '@/components/ui/PointDot';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface AlertBannerProps {
  title: string;
  severity: 'advisory' | 'warning';
  description: string;
  validUntil: string;
}

export function AlertBanner({
  title,
  severity,
  description,
  validUntil,
}: AlertBannerProps) {
  const [open, setOpen] = useState(false);
  const isWarning = severity === 'warning';

  return (
    <>
      <ScalePressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${isWarning ? 'Warning' : 'Advisory'}: ${title}. Tap for details.`}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          padding: spacing.lg,
          borderRadius: radius['2xl'],
          backgroundColor: isWarning ? colors.surface : colors.surfaceSecondary,
          borderWidth: isWarning ? 1 : 0,
          borderColor: colors.border,
        }}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {isWarning ? <PointDot size={12} strokeWidth={3.5} /> : null}
            <Typography
              variant="overline"
              color={isWarning ? colors.highlightText : colors.textMuted}
            >
              {isWarning ? 'Warning' : 'Advisory'}
            </Typography>
          </View>
          <Typography variant="title" style={{ fontSize: 17 }}>
            {title}
          </Typography>
          <Typography variant="subtext" color={colors.textSecondary} numberOfLines={2}>
            {description}
          </Typography>
        </View>

        <ChevronRight
          size={18}
          color={isWarning ? colors.textPrimary : colors.textSecondary}
        />
      </ScalePressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={title}>
        <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
          {description}
        </Typography>
        <Typography variant="subtext" color={colors.textMuted} style={{ marginTop: spacing.lg }}>
          Active until: {validUntil}
        </Typography>
      </BottomSheet>
    </>
  );
}
