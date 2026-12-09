import Constants from 'expo-constants';
import { Tabs } from 'expo-router';
import {
  CalendarDays,
  Radar,
  SlidersHorizontal,
  Sun,
} from 'lucide-react-native';

import { colors } from '@/theme';
import { ClouFeatureTour } from '@/components/navigation/ClouFeatureTour';
import { ClouTabBar } from '@/components/navigation/ClouTabBar';
import { WhatsNewSheet } from '@/components/system/WhatsNewSheet';
import { ClouLogo } from '@/components/ui/ClouLogo';
import { usePreferences } from '@/providers/AppProviders';

const WHATS_NEW_ITEMS = [
  {
    num: '01',
    title: 'Clearer weather readings',
    description: 'Updated Home and Forecast cards with the orange Point marker for right now.',
  },
  {
    num: '02',
    title: 'Guided setup & tour',
    description: 'Choose your places, units, and alert preferences on first launch.',
  },
  {
    num: '03',
    title: 'Offline-first reliability',
    description: 'Clear status badges and safe recovery when launching without connectivity.',
  },
];

export default function TabLayout() {
  const { preferences, preferencesLoaded, tourStep, updatePreferences } = usePreferences();
  const currentVersion = Constants.expoConfig?.version ?? '1.0.0';
  const showWhatsNew =
    preferencesLoaded &&
    preferences.onboardingCompleted &&
    tourStep === 0 &&
    Boolean(preferences.lastSeenVersion) &&
    preferences.lastSeenVersion !== currentVersion;

  return (
    <>
    <Tabs
      tabBar={(props) => <ClouTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => (
            <Sun color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="forecast"
        options={{
          title: 'Forecast',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="widgets"
        options={{
          title: 'Widgets',
          tabBarIcon: ({ focused, size }) => (
            <ClouLogo
              variant={focused ? 'mark' : 'mark-monochrome'}
              height={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="maps"
        options={{
          title: 'Radar',
          tabBarIcon: ({ color, size }) => (
            <Radar color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <SlidersHorizontal color={color} size={size} />
          ),
        }}
      />

      {/* Places is opened from Today header & Settings, not a tab */}
      <Tabs.Screen
        name="locations"
        options={{
          href: null,
        }}
      />

      {/* Hide the unused Expo starter screen */}
      <Tabs.Screen
        name="two"
        options={{
          href: null,
        }}
      />
    </Tabs>
    <ClouFeatureTour />
    <WhatsNewSheet
      visible={showWhatsNew}
      version={currentVersion}
      items={WHATS_NEW_ITEMS}
      onClose={() => updatePreferences({ lastSeenVersion: currentVersion })}
    />
    </>
  );
}