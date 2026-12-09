import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ClouLogo } from '@/components/ui/ClouLogo';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { usePreferences } from '@/providers/AppProviders';
import { colors, spacing } from '@/theme';

const MINI_BARS = [20, 35, 60, 100, 65, 25];

export default function WelcomeScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { completeOnboarding } = usePreferences();

  const cardEntering = (delayMs: number) =>
    reducedMotion ? undefined : FadeInDown.duration(240).delay(delayMs);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.md,
          paddingBottom: spacing['2xl'],
          justifyContent: 'space-between',
          gap: spacing['2xl'],
        }}
      >
        <View>
          {/* Top bar */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <ClouLogo variant="full" height={24} />
            <ScalePressable
              haptic="selection"
              onPress={() => {
                completeOnboarding();
                router.replace('/(tabs)');
              }}
              accessibilityRole="button"
              accessibilityLabel="Skip intro"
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
                Skip intro
              </Typography>
            </ScalePressable>
          </View>

          {/* Headline */}
          <View style={{ marginTop: spacing['2xl'], gap: spacing.md }}>
            <Typography variant="overline" color={colors.textMuted}>
              Welcome
            </Typography>
            <Typography
              variant="heading"
              style={{
                fontSize: 40,
                lineHeight: 44,
                fontWeight: '300',
                letterSpacing: -0.8,
              }}
            >
              Weather you can{'\n'}read at a glance.
            </Typography>
            <Typography variant="body" color={colors.textSecondary} style={{ lineHeight: 22 }}>
              Forecasts, rain timing, air quality and maps, with the time and source stated.
            </Typography>
          </View>

          {/* Three capability cards */}
          <View style={{ marginTop: spacing['2xl'], gap: spacing.md }}>
            <Animated.View entering={cardEntering(40)}>
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.lg,
                  padding: spacing.lg,
                }}
              >
                <View style={{ width: 56, alignItems: 'center' }}>
                  <Text
                    style={{
                      fontSize: 32,
                      fontWeight: '300',
                      color: colors.textPrimary,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    31<Text style={{ color: colors.highlight }}>°</Text>
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Typography variant="body" style={{ fontWeight: '600' }}>
                    Now
                  </Typography>
                  <Typography variant="subtext" color={colors.textSecondary}>
                    One reading first, then the detail.
                  </Typography>
                </View>
              </Card>
            </Animated.View>

            <Animated.View entering={cardEntering(100)}>
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.lg,
                  padding: spacing.lg,
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 32,
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    gap: 3,
                  }}
                >
                  {MINI_BARS.map((pct, i) => (
                    <View
                      key={i}
                      style={{
                        flex: 1,
                        height: `${pct}%`,
                        borderRadius: 3,
                        backgroundColor: colors.accent,
                        opacity: i >= 2 && i <= 4 ? 1 : 0.35,
                      }}
                    />
                  ))}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Typography variant="body" style={{ fontWeight: '600' }}>
                    Next
                  </Typography>
                  <Typography variant="subtext" color={colors.textSecondary}>
                    When rain starts and how long it lasts.
                  </Typography>
                </View>
              </Card>
            </Animated.View>

            <Animated.View entering={cardEntering(160)}>
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.lg,
                  padding: spacing.lg,
                }}
              >
                <View style={{ width: 56, alignItems: 'center' }}>
                  <Svg width={44} height={44} viewBox="0 0 48 48">
                    <Circle
                      cx={24}
                      cy={24}
                      r={19}
                      fill="none"
                      stroke={colors.textSecondary}
                      strokeWidth={3}
                      strokeDasharray="1.5 4.47"
                    />
                    <Circle
                      cx={24}
                      cy={24}
                      r={6}
                      fill={colors.surface}
                      stroke={colors.highlight}
                      strokeWidth={3.5}
                    />
                  </Svg>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Typography variant="body" style={{ fontWeight: '600' }}>
                    Where
                  </Typography>
                  <Typography variant="subtext" color={colors.textSecondary}>
                    Radar, air quality and places you follow.
                  </Typography>
                </View>
              </Card>
            </Animated.View>
          </View>
        </View>

        {/* CTA */}
        <View style={{ gap: spacing.sm }}>
          <Button
            title="Get started"
            onPress={() => router.push('/onboarding/places')}
            style={{ height: 52 }}
          />
          <Typography
            variant="subtext"
            color={colors.textSecondary}
            style={{ textAlign: 'center' }}
          >
            Setup takes three short steps.
          </Typography>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
