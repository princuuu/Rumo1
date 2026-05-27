import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type AdFormShellProps = {
  title: string;
  subtitle: string;
  progress: number;
  children: ReactNode;
  onSubmit: () => void;
  submitLabel?: string;
  headerColors?: [string, string];
};

export function AdFormShell({
  title,
  subtitle,
  progress,
  children,
  onSubmit,
  submitLabel = 'Publish ad',
  headerColors = [AppTheme.colors.primary, AppTheme.colors.primaryDark],
}: AdFormShellProps) {
  const progressWidth = useSharedValue(progress);

  progressWidth.value = withSpring(progress, AppTheme.animation.spring);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.min(100, Math.max(0, progressWidth.value))}%`,
  }));

  return (
    <View className="flex-1 bg-slate-50">
      <LinearGradient colors={headerColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <SafeAreaView edges={['top']}>
          <View className="px-5 pb-5 pt-2">
            <AnimatedPressable
              onPress={() => router.back()}
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-white/20">
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </AnimatedPressable>
            <FadeIn index={0}>
              <Text className="text-2xl font-extrabold text-white">{title}</Text>
              <Text className="mt-1 text-sm leading-5 text-indigo-100">{subtitle}</Text>
            </FadeIn>
            <View className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
              <Animated.View style={progressStyle} className="h-full rounded-full bg-white" />
            </View>
            <Text className="mt-2 text-xs font-semibold text-indigo-100">{Math.round(progress)}% complete</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        keyboardVerticalOffset={8}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-slate-100 bg-white px-5 pb-8 pt-3">
        <AnimatedPressable onPress={onSubmit} className="overflow-hidden rounded-2xl">
          <LinearGradient colors={headerColors} className="items-center py-4">
            <Text className="text-base font-bold text-white">{submitLabel}</Text>
          </LinearGradient>
        </AnimatedPressable>
      </View>
    </View>
  );
}
