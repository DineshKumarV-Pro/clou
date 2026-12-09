import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Five tabs, five tools',
    body: 'Today is now. Forecast is next. Widgets are shortcuts. Radar is where. Settings is yours.',
    pointerLeftPct: '10%' as const,
  },
  {
    step: 2,
    title: 'Forecast is next',
    body: 'Hours and days ahead, with the source and time stated.',
    pointerLeftPct: '30%' as const,
  },
  {
    step: 3,
    title: 'Widgets at a glance',
    body: 'Preview Android home-screen widgets and quick-tile shortcuts.',
    pointerLeftPct: '50%' as const,
  },
  {
    step: 4,
    title: 'Radar is where',
    body: 'Precipitation, cloud, temperature and wind layers around your places.',
    pointerLeftPct: '70%' as const,
  },
  {
    step: 5,
    title: 'Settings & places',
    body: 'Manage saved cities, units, alerts and replay this tour anytime.',
    pointerLeftPct: '90%' as const,
  },
] as const;

export function ClouFeatureTour() {
  const insets = useSafeAreaInsets();
  const { tourStep, setTourStep } = usePreferences();

  if (tourStep < 1 || tourStep > TOUR_STEPS.length) {
    return null;
  }

  const bottomPad = Math.max(insets.bottom, 16);
  const tabBarHeight = 64 + bottomPad;
  const current = TOUR_STEPS[tourStep - 1];
  const isFirst = tourStep === 1;
  const isLast = tourStep === TOUR_STEPS.length;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: tabBarHeight,
        zIndex: 60,
      }}
    >
      {/* Ink 62% scrim above the tab bar */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: 'rgba(11, 31, 75, 0.62)',
        }}
      />

      {/* Floating Tour Card */}
      <Card
        elevated
        style={{
          position: 'absolute',
          left: 20,
          right: 20,
          bottom: 24,
          padding: spacing.xl,
          gap: spacing.md,
          backgroundColor: colors.surface,
        }}
      >
        <Typography variant="overline" color={colors.textMuted}>
          Tour · {current.step} of {TOUR_STEPS.length}
        </Typography>

        <Typography variant="heading" style={{ fontSize: 22, lineHeight: 28 }}>
          {current.title}
        </Typography>

        <Typography variant="body" color={colors.textSecondary}>
          {current.body}
        </Typography>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 4,
          }}
        >
          <ScalePressable
            haptic="selection"
            onPress={() => {
              if (isFirst) {
                setTourStep(0);
              } else {
                setTourStep(tourStep - 1);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={isFirst ? 'Skip tour' : 'Previous tour step'}
            style={{ minHeight: 44, paddingHorizontal: 4, justifyContent: 'center' }}
          >
            <Typography
              variant="subtext"
              color={colors.accent}
              style={{ fontWeight: '600', fontSize: 14 }}
            >
              {isFirst ? 'Skip tour' : 'Back'}
            </Typography>
          </ScalePressable>

          {/* Progress dots */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {TOUR_STEPS.map((item) => {
              const active = item.step === tourStep;
              return (
                <View
                  key={item.step}
                  style={{
                    width: active ? 20 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: active ? colors.accent : colors.border,
                  }}
                />
              );
            })}
          </View>

          <Button
            title={isLast ? 'Done' : 'Next'}
            onPress={() => {
              if (isLast) {
                setTourStep(0);
              } else {
                setTourStep(tourStep + 1);
              }
            }}
            style={{ width: 96, minHeight: 44, height: 44, paddingHorizontal: 0 }}
          />
        </View>

        {/* Downward pointer aligned to active tour tab */}
        <View
          style={{
            position: 'absolute',
            left: current.pointerLeftPct,
            bottom: -8,
            marginLeft: -8,
            width: 16,
            height: 16,
            backgroundColor: colors.surface,
            borderRightWidth: 1,
            borderBottomWidth: 1,
            borderColor: colors.border,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </Card>
    </View>
  );
}
