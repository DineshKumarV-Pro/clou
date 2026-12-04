import React from 'react';
import {
  RefreshControl,
  ScrollView,
  View,
  type ScrollViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout } from '@/theme';

interface ScreenContainerProps extends ScrollViewProps {
  scrollable?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  bottomTabOffset?: number;
}

export function ScreenContainer({
  children,
  scrollable = true,
  refreshing = false,
  onRefresh,
  bottomTabOffset = 96,
  contentContainerStyle,
  style,
  ...props
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();

  if (!scrollable) {
    return (
      <View
        style={[
          {
            flex: 1,
            backgroundColor: colors.background,
            paddingTop: insets.top + 12,
            paddingBottom: insets.bottom + bottomTabOffset,
            paddingHorizontal: layout.screenHorizontalPadding,
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      {...props}
      style={[{ flex: 1, backgroundColor: colors.background }, style]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        ) : undefined
      }
      contentContainerStyle={[
        {
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + bottomTabOffset,
          paddingHorizontal: layout.screenHorizontalPadding,
        },
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}
