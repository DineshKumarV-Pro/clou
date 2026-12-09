import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { X } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

export interface WhatsNewItem {
  num: string;
  title: string;
  description: string;
}

interface WhatsNewSheetProps {
  visible: boolean;
  version: string;
  headline?: string;
  items: WhatsNewItem[];
  onClose: () => void;
  onSeeReleaseNotes?: () => void;
}

export function WhatsNewSheet({
  visible,
  version,
  headline = 'Three things changed',
  items,
  onClose,
  onSeeReleaseNotes,
}: WhatsNewSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(11, 31, 75, 0.5)',
          justifyContent: 'flex-end',
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius['3xl'],
            borderTopRightRadius: radius['3xl'],
            paddingHorizontal: spacing.xl,
            paddingTop: 12,
            paddingBottom: spacing['2xl'],
            gap: 14,
          }}
        >
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.border,
              alignSelf: 'center',
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography variant="overline" color={colors.textMuted}>
              What’s new · version {version}
            </Typography>
            <ScalePressable
              haptic="selection"
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={{
                width: 44,
                height: 44,
                marginRight: -10,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={20} color={colors.textSecondary} />
            </ScalePressable>
          </View>

          <Typography
            variant="heading"
            style={{ fontSize: 30, lineHeight: 34, fontWeight: '500' }}
          >
            {headline}
          </Typography>

          <View>
            {items.map((item, idx) => (
              <View
                key={item.num}
                style={{
                  flexDirection: 'row',
                  gap: 14,
                  paddingVertical: 14,
                  borderTopWidth: 1,
                  borderBottomWidth: idx === items.length - 1 ? 1 : 0,
                  borderColor: colors.border,
                }}
              >
                <Typography
                  variant="overline"
                  color={colors.highlightText}
                  style={{ width: 22 }}
                >
                  {item.num}
                </Typography>
                <View style={{ flex: 1, gap: 2 }}>
                  <Typography variant="body" style={{ fontWeight: '600' }}>
                    {item.title}
                  </Typography>
                  <Typography variant="subtext" color={colors.textSecondary}>
                    {item.description}
                  </Typography>
                </View>
              </View>
            ))}
          </View>

          <Button
            title="Continue"
            onPress={onClose}
            style={{ height: 52 }}
          />
          {onSeeReleaseNotes ? (
            <Button
              title="See full release notes"
              variant="tertiary"
              onPress={onSeeReleaseNotes}
              style={{ marginTop: -6 }}
            />
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
