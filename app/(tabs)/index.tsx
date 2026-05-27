import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { PrimaryButton } from '@/components/ui/primary-button';
import { AppTheme } from '@/constants/theme';

const features = [
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'Verified Profiles',
    description: 'ID checks and social verification keep every listing trustworthy.',
  },
  {
    icon: 'sparkles-outline' as const,
    title: 'Smart Match Score',
    description: 'Compatibility rankings by lifestyle, budget, and move-in timeline.',
  },
  {
    icon: 'chatbubble-ellipses-outline' as const,
    title: 'Instant Chat',
    description: 'Connect with owners and flatmates through secure messaging.',
  },
];

const testimonials = [
  {
    quote: 'Found my dream 2BHK in 4 days and met an amazing roommate. Rumo is magic.',
    name: 'Mira S.',
    role: 'Product Designer',
  },
  {
    quote: 'Filters are precise. I only saw listings in my budget with zero spam calls.',
    name: 'Rohan T.',
    role: 'Software Engineer',
  },
];

export default function HomeScreen() {
  return (
    <ScrollView className="flex-1 bg-slate-950" showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={[AppTheme.colors.gradientStart, '#1E1B4B', AppTheme.colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-6 pb-20 pt-4">
        <SafeAreaView edges={['top']}>
          <FadeIn index={0}>
            <View className="mb-12 flex-row items-center justify-between">
              <Text className="text-2xl font-black tracking-tight text-white">Rumo</Text>
              <AnimatedPressable
                onPress={() => router.push('/signup')}
                className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5">
                <Text className="text-sm font-semibold text-white">Get Started</Text>
              </AnimatedPressable>
            </View>
          </FadeIn>

          <FadeIn index={1}>
            <Text className="mb-4 text-4xl font-extrabold leading-tight text-white">
              Find your perfect flat and flatmates, faster.
            </Text>
            <Text className="mb-8 text-base leading-7 text-indigo-100">
              Discover verified homes, match with compatible people, and move in confidently.
            </Text>
          </FadeIn>

          <FadeIn index={2} className="mb-8 flex-row flex-wrap gap-3">
            <PrimaryButton label="Start Matching" onPress={() => router.push('/signup')} />
            <AnimatedPressable
              onPress={() => router.push('/login')}
              className="rounded-2xl border border-white/30 bg-white/10 px-6 py-4">
              <Text className="font-semibold text-white">I have an account</Text>
            </AnimatedPressable>
          </FadeIn>

          <FadeIn index={3}>
            <View className="rounded-3xl border border-white/15 bg-white/10 p-6">
              <Text className="mb-1 text-lg font-bold text-white">Search Flats</Text>
              <Text className="mb-4 text-sm text-indigo-100">City, budget, and move-in date.</Text>
              <View className="gap-3">
                <TextInput
                  placeholder="City or locality"
                  placeholderTextColor="#94A3B8"
                  className="rounded-2xl bg-white px-4 py-3.5 text-slate-900"
                />
                <TextInput
                  placeholder="Budget per month"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  className="rounded-2xl bg-white px-4 py-3.5 text-slate-900"
                />
                <TextInput
                  placeholder="Preferred move-in date"
                  placeholderTextColor="#94A3B8"
                  className="rounded-2xl bg-white px-4 py-3.5 text-slate-900"
                />
                <AnimatedPressable
                  onPress={() => router.push('/search-results')}
                  className="mt-1 overflow-hidden rounded-2xl">
                  <LinearGradient
                    colors={['#F43F5E', '#E11D48']}
                    className="items-center px-4 py-3.5">
                    <Text className="font-bold text-white">Search Available Flats</Text>
                  </LinearGradient>
                </AnimatedPressable>
              </View>
            </View>
          </FadeIn>
        </SafeAreaView>
      </LinearGradient>

      <View className="bg-white px-6 py-16">
        <FadeIn index={4}>
          <Text className="text-center text-3xl font-extrabold text-slate-900">Why Rumo</Text>
          <Text className="mx-auto mt-3 max-w-sm text-center text-base text-slate-600">
            Built for modern renters with trust-first design and instant connections.
          </Text>
        </FadeIn>

        <View className="mt-10 gap-4">
          {features.map((feature, index) => (
            <FadeIn key={feature.title} index={index + 5}>
              <View className="rounded-3xl border border-slate-100 bg-slate-50 p-6">
                <View className="mb-4 h-12 w-12 items-center justify-center rounded-2xl bg-brand-100">
                  <Ionicons name={feature.icon} size={24} color={AppTheme.colors.primary} />
                </View>
                <Text className="mb-2 text-lg font-bold text-slate-900">{feature.title}</Text>
                <Text className="leading-6 text-slate-600">{feature.description}</Text>
              </View>
            </FadeIn>
          ))}
        </View>
      </View>

      <LinearGradient colors={['#F8FAFC', '#EDE9FE']} className="px-6 py-16">
        <FadeIn index={8}>
          <Text className="text-center text-3xl font-extrabold text-slate-900">Loved by renters</Text>
        </FadeIn>
        <View className="mt-10 gap-4">
          {testimonials.map((testimonial, index) => (
            <FadeIn key={testimonial.name} index={index + 9}>
              <View className="rounded-3xl bg-white p-7 shadow-sm">
                <Text className="mb-4 text-base leading-7 text-slate-700">&quot;{testimonial.quote}&quot;</Text>
                <Text className="font-bold text-slate-900">{testimonial.name}</Text>
                <Text className="text-sm text-slate-500">{testimonial.role}</Text>
              </View>
            </FadeIn>
          ))}
        </View>
      </LinearGradient>

      <View className="bg-slate-900 px-6 py-16">
        <FadeIn index={11}>
          <View className="items-center overflow-hidden rounded-3xl">
            <LinearGradient
              colors={[AppTheme.colors.primary, '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="w-full items-center px-7 py-12">
              <Text className="text-center text-3xl font-extrabold text-white">Get the Rumo app</Text>
              <Text className="mt-3 max-w-sm text-center text-base leading-7 text-indigo-100">
                Instant alerts, personalized matches, and one-tap chat.
              </Text>
              <View className="mt-8 w-full gap-3">
                <AnimatedPressable className="rounded-2xl bg-white px-6 py-3.5">
                  <Text className="text-center font-bold text-slate-900">App Store</Text>
                </AnimatedPressable>
                <AnimatedPressable className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5">
                  <Text className="text-center font-bold text-white">Google Play</Text>
                </AnimatedPressable>
              </View>
            </LinearGradient>
          </View>
        </FadeIn>
      </View>

      <View className="bg-slate-950 px-6 py-8">
        <Text className="text-center text-sm text-slate-500">© 2026 Rumo. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
}
