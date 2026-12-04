import React, { useState } from 'react';
import { View } from 'react-native';
import { AlertTriangle, ChevronRight } from 'lucide-react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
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
  const bg = isWarning ? '#FEF2F2' : '#FFFBEB';
  const border = isWarning ? '#FECACA' : '#FDE68A';
  const accent = isWarning ? colors.status.danger : colors.status.warning;

  return (
    <>
      <ScalePressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${title}. Tap for details.`}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          padding: spacing.md,
          borderRadius: radius.xl,
          backgroundColor: bg,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.full,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AlertTriangle size={18} color={accent} />
        </View>

        <View style={{ flex: 1 }}>
          <Typography variant="caption" color={accent} style={{ fontWeight: '700' }}>
            {title}
          </Typography>
          <Typography variant="caption" color={colors.textSecondary} numberOfLines={1}>
            {description}
          </Typography>
        </View>

        <ChevronRight size={18} color={accent} />
      </ScalePressable>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={title}>
        <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
          {description}
        </Typography>
        <Typography variant="caption" color={colors.textMuted} style={{ marginTop: spacing.lg }}>
          Active until: {validUntil}
        </Typography>
      </BottomSheet>
    </>
  );
}
