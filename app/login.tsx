import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { PrimaryButton } from '@/components/ui/primary-button';
import { AppTheme } from '@/constants/theme';

export default function LoginScreen() {
  return (
    <View className="flex-1 bg-slate-50">
      <LinearGradient
        colors={[AppTheme.colors.gradientStart, AppTheme.colors.gradientMid, AppTheme.colors.primary]}
        className="absolute left-0 right-0 top-0 h-72"
      />
      <SafeAreaView className="flex-1">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <FadeIn index={0}>
            <View className="mt-6 mb-8">
              <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <Text className="text-2xl font-black text-white">R</Text>
              </View>
              <Text className="text-sm font-semibold text-indigo-200">Rumo</Text>
              <Text className="mt-2 text-3xl font-extrabold text-white">Welcome back</Text>
              <Text className="mt-2 text-base leading-6 text-indigo-100">
                Log in to find your next flat and perfect flatmate.
              </Text>
            </View>
          </FadeIn>

          <FadeIn index={1}>
            <View className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg">
              <Text className="mb-2 text-sm font-semibold text-slate-700">Email</Text>
              <TextInput
                placeholder="you@example.com"
                placeholderTextColor={AppTheme.colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900"
              />

              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-slate-700">Password</Text>
                <AnimatedPressable onPress={() => router.push('/forgot-password')}>
                  <Text className="text-sm font-semibold text-brand-600">Forgot?</Text>
                </AnimatedPressable>
              </View>
              <TextInput
                placeholder="Enter your password"
                placeholderTextColor={AppTheme.colors.textMuted}
                secureTextEntry
                className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900"
              />

              <PrimaryButton label="Continue" onPress={() => router.replace('/(tabs)/roommates')} />

              <View className="my-5 flex-row items-center gap-3">
                <View className="h-px flex-1 bg-slate-200" />
                <Text className="text-sm text-slate-500">or</Text>
                <View className="h-px flex-1 bg-slate-200" />
              </View>

              <AnimatedPressable className="mb-3 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3.5">
                <View className="h-6 w-6 items-center justify-center rounded-full bg-red-500">
                  <Text className="text-xs font-bold text-white">G</Text>
                </View>
                <Text className="text-base font-semibold text-slate-800">Continue with Google</Text>
              </AnimatedPressable>

              <AnimatedPressable
                onPress={() => router.push('/phone-otp')}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-brand-50 py-3.5">
                <Ionicons name="phone-portrait-outline" size={18} color={AppTheme.colors.primaryDark} />
                <Text className="text-base font-bold text-brand-800">Login with Phone OTP</Text>
              </AnimatedPressable>
            </View>
          </FadeIn>

          <FadeIn index={2} className="mt-6">
            <View className="flex-row justify-center">
              <Text className="text-slate-600">New here?</Text>
              <AnimatedPressable onPress={() => router.push('/signup')}>
                <Text className="font-bold text-brand-600"> Create an account</Text>
              </AnimatedPressable>
            </View>
          </FadeIn>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
