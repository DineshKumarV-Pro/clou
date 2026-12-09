import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CLOU_EASING } from '@/animations/presets';
import { ClouLogo } from '@/components/ui/ClouLogo';
import { PointDot } from '@/components/ui/PointDot';
import { Typography } from '@/components/ui/Typography';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors } from '@/theme';

const TOTAL_TICKS = 26;

export function ClouSplashView() {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(320);

  const logoOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const logoScale = useSharedValue(reducedMotion ? 1 : 0.96);
  const pointProgress = useSharedValue(reducedMotion ? 0.39 : 0.08);

  useEffect(() => {
    if (reducedMotion) {
      logoOpacity.value = 1;
      logoScale.value = 1;
      pointProgress.value = 0.39;
      return;
    }

    logoOpacity.value = withTiming(1, { duration: 360, easing: CLOU_EASING });
    logoScale.value = withTiming(1, { duration: 360, easing: CLOU_EASING });

    pointProgress.value = withRepeat(
      withSequence(
        withTiming(0.86, { duration: 1150, easing: Easing.inOut(Easing.cubic) }),
        withTiming(0.14, { duration: 1150, easing: Easing.inOut(Easing.cubic) })
      ),
      -1,
      false
    );
  }, [reducedMotion, logoOpacity, logoScale, pointProgress]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const pointStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pointProgress.value * trackWidth - 9 }],
  }));

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Centered CLOU Lockup */}
      <Animated.View style={logoStyle}>
        <ClouLogo variant="full" height={60} />
      </Animated.View>

      {/* Bottom Precision Ruler + Animated Point */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: Math.max(insets.bottom + 44, 56),
          alignItems: 'center',
          gap: 36,
        }}
      >
        <View
          onLayout={(e) => {
            if (e.nativeEvent.layout.width > 0) {
              setTrackWidth(e.nativeEvent.layout.width);
            }
          }}
          style={{
            width: '100%',
            height: 24,
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* Horizontal hairline */}
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              height: 1.5,
              backgroundColor: colors.border,
            }}
          />

          {/* Ruler ticks */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 6,
            }}
          >
            {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
              const isMajor = idx % 5 === 0;
              return (
                <View
                  key={idx}
                  style={{
                    width: isMajor ? 1.5 : 1,
                    height: isMajor ? 22 : 10,
                    backgroundColor: isMajor ? '#9FB0CC' : colors.border,
                    borderRadius: 1,
                  }}
                />
              );
            })}
          </View>

          {/* Gliding orange Point ring */}
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: 0,
              },
              pointStyle,
            ]}
          >
            <PointDot size={18} strokeWidth={4.5} />
          </Animated.View>
        </View>

        <Typography
          variant="overline"
          color={colors.textMuted}
          style={{ letterSpacing: 1.8 }}
        >
          Weather, read precisely
        </Typography>
      </View>
    </View>
  );
}
