import React from 'react';
import { View } from 'react-native';
import type { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassPanel } from '@/components/ui/GlassPanel';
import { ScalePressable } from '@/components/ui/ScalePressable';
import { Typography } from '@/components/ui/Typography';
import { colors, radius } from '@/theme';

type TabBarRenderFn = NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>;
type ExpoRouterTabBarProps = Parameters<TabBarRenderFn>[0];

export function ClouTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: ExpoRouterTabBarProps) {
  const insets = useSafeAreaInsets();

  const visibleRoutes = state.routes.filter((route) => {
    const options = descriptors[route.key]?.options as
      | { href?: string | null }
      | undefined;
    return options?.href !== null && route.name !== 'two';
  });

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: Math.max(insets.bottom + 8, 16),
        zIndex: 50,
      }}
    >
      <GlassPanel
        intensity={42}
        borderRadius={radius['3xl']}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 8,
          paddingVertical: 6,
          elevation: 6,
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
        }}
      >
        {visibleRoutes.map((route) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;

          const isFocused = state.routes[state.index]?.key === route.key;
          const color = isFocused ? colors.accent : colors.textMuted;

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
              scaleTo={0.95}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              style={{
                flex: 1,
                minHeight: 48,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: radius['2xl'],
                backgroundColor: isFocused ? colors.accentLight : 'transparent',
                paddingVertical: 6,
                gap: 2,
              }}
            >
              {options.tabBarIcon?.({
                focused: isFocused,
                color,
                size: 20,
              })}
              <Typography
                variant="caption"
                color={color}
                style={{
                  fontSize: 11,
                  fontWeight: isFocused ? '700' : '500',
                }}
              >
                {label}
              </Typography>
            </ScalePressable>
          );
        })}
      </GlassPanel>
    </View>
  );
}
