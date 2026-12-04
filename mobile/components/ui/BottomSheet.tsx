import React, { useEffect } from 'react';
import {
  Modal,
  Pressable,
  View,
  type ViewProps,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gentleSpring } from '@/animations/presets';
import { Typography } from '@/components/ui/Typography';
import { colors, radius, spacing } from '@/theme';

interface BottomSheetProps extends ViewProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  style,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(480);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, gentleSpring);
    } else {
      translateY.value = 480;
    }
  }, [visible, translateY]);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 100 || e.velocityY > 700) {
        translateY.value = withTiming(520, { duration: 180 }, () => {
          runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(0, gentleSpring);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          onPress={onClose}
          accessibilityLabel="Close sheet"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.35)',
          }}
        />

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              {
                backgroundColor: colors.surface,
                borderTopLeftRadius: radius['3xl'],
                borderTopRightRadius: radius['3xl'],
                paddingHorizontal: spacing.xl,
                paddingTop: spacing.md,
                paddingBottom: Math.max(insets.bottom + 16, 28),
                borderTopWidth: 1,
                borderColor: colors.border,
                maxHeight: '85%',
              },
              sheetStyle,
              style,
            ]}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: radius.full,
                backgroundColor: colors.border,
                alignSelf: 'center',
                marginBottom: spacing.lg,
              }}
            />
            {title ? (
              <Typography variant="title" style={{ marginBottom: spacing.md }}>
                {title}
              </Typography>
            ) : null}
            {children}
          </Animated.View>
        </GestureDetector>
      </View>
    </Modal>
  );
}
