import React from 'react';
import { Linking, Modal, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface UpdateAvailableDialogProps {
  visible: boolean;
  version: string;
  storeUrl?: string;
  onDismiss: () => void;
}

export function UpdateAvailableDialog({
  visible,
  version,
  storeUrl = 'https://play.google.com/store/apps/details?id=com.dineshkumarv.clou',
  onDismiss,
}: UpdateAvailableDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(11, 31, 75, 0.5)',
          justifyContent: 'center',
          paddingHorizontal: spacing.xl,
        }}
      >
        <View
          accessibilityRole="alert"
          accessibilityLabel="Update available"
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius['3xl'],
            padding: spacing['2xl'],
            gap: spacing.md,
          }}
        >
          <Typography
            variant="heading"
            style={{ fontSize: 28, lineHeight: 32, fontWeight: '500' }}
          >
            An update is available
          </Typography>
          <Typography variant="body" color={colors.textSecondary}>
            Version {version} is ready on Google Play. Your places and settings stay as they are.
          </Typography>
          <Typography variant="subtext" color={colors.textSecondary}>
            You can keep using this version for now.
          </Typography>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: spacing.sm,
              marginTop: spacing.sm,
            }}
          >
            <Button
              title="Not now"
              variant="tertiary"
              onPress={onDismiss}
              style={{ paddingHorizontal: spacing.xl }}
            />
            <Button
              title="Update"
              onPress={() => {
                Linking.openURL(storeUrl).catch(() => {});
              }}
              style={{ paddingHorizontal: spacing.xl }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
