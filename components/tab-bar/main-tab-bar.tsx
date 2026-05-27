import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { PostAdMenu } from '@/components/post-ad/post-ad-menu';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { AppTheme } from '@/constants/theme';

type TabConfig = {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
};

const sideTabs: TabConfig[] = [
  { name: 'roommates', label: 'Roommates', icon: 'people-outline', iconFocused: 'people' },
  { name: 'properties', label: 'Properties', icon: 'home-outline', iconFocused: 'home' },
  { name: 'profile', label: 'Profile', icon: 'person-outline', iconFocused: 'person' },
];

export function MainTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [postMenuOpen, setPostMenuOpen] = useState(false);

  const renderTab = (routeName: string, config: TabConfig) => {
    const routeIndex = state.routes.findIndex((r) => r.name === routeName);
    if (routeIndex < 0) return null;

    const isFocused = state.index === routeIndex;
    const color = isFocused ? AppTheme.colors.primary : AppTheme.colors.textMuted;

    return (
      <AnimatedPressable
        key={routeName}
        onPress={() => router.push(`/(tabs)/${routeName}`)}
        className="flex-1 items-center justify-center py-1"
        haptic>
        <Ionicons name={isFocused ? config.iconFocused : config.icon} size={24} color={color} />
        <Text className={`mt-1 text-[11px] font-semibold ${isFocused ? 'text-brand-600' : 'text-slate-400'}`}>
          {config.label}
        </Text>
      </AnimatedPressable>
    );
  };

  return (
    <>
      <View
        className="flex-row items-end border-t border-slate-100 bg-white px-3"
        style={{
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 10),
          paddingTop: 10,
          ...Platform.select({
            ios: {
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: -6 },
              shadowOpacity: 0.08,
              shadowRadius: 16,
            },
            default: { elevation: 14 },
          }),
        }}>
        {renderTab('roommates', sideTabs[0])}
        {renderTab('properties', sideTabs[1])}

        <View className="mx-1 mb-1 items-center" style={{ width: 88 }}>
          <AnimatedPressable
            onPress={() => setPostMenuOpen(true)}
            className="items-center justify-center overflow-hidden rounded-3xl"
            style={{
              width: 72,
              height: 72,
              marginTop: -28,
              ...AppTheme.shadows?.fab,
            }}
            haptic>
            <LinearGradient
              colors={[AppTheme.colors.primary, '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="h-full w-full items-center justify-center">
              <Ionicons name="add" size={34} color="#fff" />
            </LinearGradient>
          </AnimatedPressable>
          <Text className="mt-1 text-[11px] font-bold text-brand-600">Post Ad</Text>
        </View>

        {renderTab('profile', sideTabs[2])}
      </View>

      <PostAdMenu visible={postMenuOpen} onClose={() => setPostMenuOpen(false)} />
    </>
  );
}


