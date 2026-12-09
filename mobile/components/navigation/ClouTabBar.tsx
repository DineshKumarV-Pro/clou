import React from 'react';
import { View } from 'react-native';
import type { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { usePreferences } from '@/providers/AppProviders';
import { colors } from '@/theme';

type TabBarRenderFn = NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>;
type ExpoRouterTabBarProps = Parameters<TabBarRenderFn>[0];

export function ClouTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: ExpoRouterTabBarProps) {
  const insets = useSafeAreaInsets();
  const { tourStep } = usePreferences();
  const bottomPad = Math.max(insets.bottom, 9);

  const visibleRoutes = state.routes.filter((route) => {
    const options = descriptors[route.key]?.options as
      | { href?: string | null }
      | undefined;
    return (
      options?.href !== null &&
      route.name !== 'two' &&
      route.name !== 'locations'
    );
  });

  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 64 + bottomPad,
        paddingBottom: bottomPad,
        paddingHorizontal: 8,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        flexDirection: 'row',
        zIndex: 50,
      }}
    >
      {visibleRoutes.map((route, idx) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;

        const isFocused = state.routes[state.index]?.key === route.key;
        const isTourHighlighted =
          (tourStep === 2 && idx === 1) ||
          (tourStep === 3 && idx === 2) ||
          (tourStep === 4 && idx === 3) ||
          (tourStep === 5 && idx === 4);
        const color = isFocused ? colors.textPrimary : colors.textSecondary;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <ScalePressable
            key={route.key}
            haptic="selection"
            scaleTo={0.98}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            style={{
              flex: 1,
              height: 64,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              position: 'relative',
              borderRadius: isTourHighlighted ? 14 : 0,
              backgroundColor: isTourHighlighted
                ? colors.surfaceSecondary
                : 'transparent',
            }}
          >
            {isFocused ? (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  width: 20,
                  height: 3,
                  borderRadius: 2,
                  backgroundColor: colors.highlight,
                }}
              />
            ) : null}
            {options.tabBarIcon?.({
              focused: isFocused,
              color,
              size: 22,
            })}
            <Typography
              variant="caption"
              color={color}
              numberOfLines={1}
              style={{
                fontSize: 12,
                lineHeight: 14,
                fontWeight: isFocused ? '600' : '500',
                textAlign: 'center',
              }}
            >
              {label}
            </Typography>
          </ScalePressable>
        );
      })}
    </View>
  );
}
