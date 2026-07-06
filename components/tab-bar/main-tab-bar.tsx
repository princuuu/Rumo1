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

// Explicit mapping configurations tied straight to the exact index orders
const TAB_META: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap; iconFocused: keyof typeof Ionicons.glyphMap }> = {
  roommates: { label: 'Roommates', icon: 'people-outline', iconFocused: 'people' },
  properties: { label: 'Properties', icon: 'home-outline', iconFocused: 'home' },
  chats: { label: 'Chats', icon: 'chatbubble-outline', iconFocused: 'chatbubble' },
  profile: { label: 'Profile', icon: 'person-outline', iconFocused: 'person' },
};

export function MainTabBar({ state, descriptors }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [postMenuOpen, setPostMenuOpen] = useState(false);

  // Helper template to render tabs safely by their direct position index
  const renderTabByIndex = (index: number) => {
    const route = state.routes[index];
    if (!route) return null;

    const isFocused = state.index === index;
    const { options } = descriptors[route.key];
    const meta = TAB_META[route.name] || { label: route.name, icon: 'ellipse-outline', iconFocused: 'ellipse' };
    const badge = options.tabBarBadge;

    return (
      <AnimatedPressable
        key={route.key}
        onPress={() => router.push(`/(tabs)/${route.name}`)}
        className="flex-1 items-center justify-center py-1 relative"
        haptic
      >
        <Ionicons
          name={isFocused ? meta.iconFocused : meta.icon}
          size={24}
          color={isFocused ? AppTheme.colors.primary : AppTheme.colors.textMuted}
        />

        <Text
          className={`mt-1 text-[11px] font-semibold ${
            isFocused ? 'text-brand-600' : 'text-slate-400'
          }`}
        >
          {meta.label}
        </Text>

        {/* Dynamic Alert Notification Bubble */}
        {route.name === 'chats' && badge && (
          <View className="absolute top-0 right-4 min-w-[16px] h-4 bg-rose-500 rounded-full items-center justify-center px-1 shadow-sm border border-white">
            <Text className="text-white text-[9px] font-black">{badge}</Text>
          </View>
        )}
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
        }}
      >
        {/* Left Hand Buttons (Roommates & Properties) */}
        {renderTabByIndex(0)}
        {renderTabByIndex(1)}

        {/* Fixed Center Piece Action Button Container */}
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
            haptic
          >
            <LinearGradient
              colors={[AppTheme.colors.primary, '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="h-full w-full items-center justify-center"
            >
              <Ionicons name="add" size={34} color="#fff" />
            </LinearGradient>
          </AnimatedPressable>

          <Text className="mt-1 text-[11px] font-bold text-brand-600">
            Post Ad
          </Text>
        </View>

        {/* Right Hand Buttons (Chats & Profile) */}
        {renderTabByIndex(2)}
        {renderTabByIndex(3)}
      </View>

      <PostAdMenu visible={postMenuOpen} onClose={() => setPostMenuOpen(false)} />
    </>
  );
}