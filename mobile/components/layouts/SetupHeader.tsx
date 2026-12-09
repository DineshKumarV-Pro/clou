import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { usePreferences } from '@/providers/AppProviders';
import { colors, radius, spacing } from '@/theme';

interface SetupHeaderProps {
  step: 1 | 2 | 3;
}

export function SetupHeader({ step }: SetupHeaderProps) {
  const router = useRouter();
  const { completeOnboarding } = usePreferences();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/onboarding/welcome');
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <ScalePressable
            haptic="selection"
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={{
              width: 44,
              height: 44,
              borderRadius: radius.lg,
              backgroundColor: colors.surfaceSecondary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={20} color={colors.textPrimary} />
          </ScalePressable>
          <Typography variant="overline" color={colors.textMuted}>
            Setup · {step} of 3
          </Typography>
        </View>

        <ScalePressable
          haptic="selection"
          onPress={() => {
            completeOnboarding();
            router.replace('/(tabs)');
          }}
          accessibilityRole="button"
          accessibilityLabel="Skip setup"
          style={{
            minHeight: 44,
            paddingHorizontal: 8,
            justifyContent: 'center',
          }}
        >
          <Typography
            variant="subtext"
            color={colors.accent}
            style={{ fontWeight: '600', fontSize: 14 }}
          >
            Skip
          </Typography>
        </ScalePressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 4, height: 6 }}>
        {[1, 2, 3].map((idx) => (
          <View
            key={idx}
            style={{
              flex: 1,
              borderRadius: 3,
              backgroundColor:
                idx <= step ? colors.accent : colors.surfaceSecondary,
            }}
          />
        ))}
      </View>
    </View>
  );
}
