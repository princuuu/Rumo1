import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type FlatItem = {
  id: string;
  image: string;
  rent: string;
  area: string;
  genderPreference: string;
  flatType: string;
  location: string;
};

const categories = ['Studio', '1 BHK', '2 BHK', '3 BHK', 'PG', 'Pet Friendly'];

const recommendedFlats: FlatItem[] = [
  {
    id: 'r1',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    rent: 'INR 22,000/mo',
    area: 'Koramangala, Bangalore',
    genderPreference: 'Any',
    flatType: '2 BHK',
    location: '2.1 km away',
  },
  {
    id: 'r2',
    image: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=800&q=80',
    rent: 'INR 15,500/mo',
    area: 'Hinjewadi, Pune',
    genderPreference: 'Female',
    flatType: '1 BHK',
    location: '3.4 km away',
  },
  {
    id: 'r3',
    image: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=800&q=80',
    rent: 'INR 18,000/mo',
    area: 'Gachibowli, Hyderabad',
    genderPreference: 'Male',
    flatType: 'Studio',
    location: '1.6 km away',
  },
];

const nearbyFlats: FlatItem[] = [
  {
    id: 'n1',
    image: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
    rent: 'INR 19,000/mo',
    area: 'Whitefield, Bangalore',
    genderPreference: 'Any',
    flatType: '2 BHK',
    location: '900 m away',
  },
  {
    id: 'n2',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
    rent: 'INR 13,500/mo',
    area: 'Viman Nagar, Pune',
    genderPreference: 'Female',
    flatType: 'PG',
    location: '1.2 km away',
  },
];

function FlatCard({
  item,
  compact = false,
  index = 0,
}: {
  item: FlatItem;
  compact?: boolean;
  index?: number;
}) {
  return (
    <FadeIn index={index} style={compact ? { width: 290 } : undefined}>
      <AnimatedPressable
        onPress={() => router.push('/flat-details')}
        className={`overflow-hidden rounded-3xl border border-slate-100 bg-white ${compact ? 'w-[290px]' : 'w-full'}`}
        style={AppTheme.shadows?.card}>
        <Image source={{ uri: item.image }} contentFit="cover" className="h-44 w-full" transition={300} />
        <View className="p-4">
          <Text className="text-lg font-extrabold text-slate-900">{item.rent}</Text>
          <Text className="mt-1 text-sm font-medium text-slate-600">{item.area}</Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            <View className="rounded-full bg-brand-50 px-3 py-1.5">
              <Text className="text-xs font-semibold text-brand-700">Pref: {item.genderPreference}</Text>
            </View>
            <View className="rounded-full bg-slate-100 px-3 py-1.5">
              <Text className="text-xs font-semibold text-slate-700">{item.flatType}</Text>
            </View>
          </View>
          <View className="mt-3 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={14} color={AppTheme.colors.textMuted} />
            <Text className="text-xs font-medium text-slate-500">{item.location}</Text>
          </View>
        </View>
      </AnimatedPressable>
    </FadeIn>
  );
}

export default function FlatmateHomeScreen() {
  const [activeCategory, setActiveCategory] = useState('2 BHK');

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 112, paddingHorizontal: 20, paddingTop: 8 }}>
        <FadeIn index={0}>
          <View className="mb-5 flex-row items-center justify-between">
            <View>
              <Text className="text-sm font-semibold text-brand-600">Good evening</Text>
              <Text className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Find your next home</Text>
            </View>
            <AnimatedPressable
              onPress={() => router.push('/notifications')}
              className="h-11 w-11 items-center justify-center rounded-2xl bg-white border border-slate-100">
              <Ionicons name="notifications-outline" size={22} color={AppTheme.colors.text} />
            </AnimatedPressable>
          </View>
        </FadeIn>

        <FadeIn index={1}>
          <View className="mb-4 flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3.5 shadow-sm">
            <Ionicons name="search" size={20} color={AppTheme.colors.primary} />
            <TextInput
              placeholder="Search flats, localities, metro..."
              placeholderTextColor={AppTheme.colors.textMuted}
              className="flex-1 text-base text-slate-900"
              onFocus={() => router.push('/search-results')}
            />
          </View>
        </FadeIn>

        <FadeIn index={2}>
          <View className="mb-5 flex-row items-center justify-between">
            <AnimatedPressable className="flex-row items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3">
              <Ionicons name="location" size={18} color={AppTheme.colors.primaryDark} />
              <Text className="text-sm font-semibold text-brand-800">Bangalore</Text>
              <Ionicons name="chevron-down" size={16} color={AppTheme.colors.primaryDark} />
            </AnimatedPressable>
            <AnimatedPressable onPress={() => router.push('/search-results')} className="overflow-hidden rounded-2xl">
              <LinearGradient
                colors={[AppTheme.colors.primary, AppTheme.colors.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="px-5 py-3">
                <Text className="font-bold text-white">Filters</Text>
              </LinearGradient>
            </AnimatedPressable>
          </View>
        </FadeIn>

        <FadeIn index={3}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <AnimatedPressable
                  key={category}
                  onPress={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2.5 ${isActive ? 'bg-brand-600' : 'border border-slate-200 bg-white'}`}>
                  <Text className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-600'}`}>
                    {category}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </ScrollView>
        </FadeIn>

        <FadeIn index={4} className="mt-7">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-xl font-extrabold text-slate-900">Recommended</Text>
            <AnimatedPressable onPress={() => router.push('/search-results')}>
              <Text className="text-sm font-semibold text-brand-600">See all</Text>
            </AnimatedPressable>
          </View>
        </FadeIn>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingBottom: 8 }}>
          {recommendedFlats.map((flat, index) => (
            <FlatCard key={flat.id} item={flat} compact index={index + 5} />
          ))}
        </ScrollView>

        <FadeIn index={8} className="mt-8">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-xl font-extrabold text-slate-900">Nearby</Text>
            <Text className="text-sm font-semibold text-brand-600">View map</Text>
          </View>
        </FadeIn>

        <View className="gap-4">
          {nearbyFlats.map((flat, index) => (
            <FlatCard key={flat.id} item={flat} index={index + 9} />
          ))}
        </View>

        <FadeIn index={11} className="mt-8">
          <View className="flex-row gap-3">
            <AnimatedPressable
              onPress={() => router.push('/chat-list')}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-4">
              <Ionicons name="chatbubbles-outline" size={20} color={AppTheme.colors.primary} />
              <Text className="font-semibold text-slate-800">Messages</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => router.push('/saved-listings')}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-4">
              <Ionicons name="heart-outline" size={20} color={AppTheme.colors.accent} />
              <Text className="font-semibold text-slate-800">Saved</Text>
            </AnimatedPressable>
          </View>
        </FadeIn>
      </ScrollView>

      <AnimatedPressable
        onPress={() => router.push('/create-listing')}
        className="absolute bottom-8 right-6 h-16 w-16 items-center justify-center rounded-full"
        style={AppTheme.shadows?.fab}>
        <LinearGradient
          colors={[AppTheme.colors.primary, '#7C3AED']}
          className="h-16 w-16 items-center justify-center rounded-full">
          <Ionicons name="add" size={32} color="#fff" />
        </LinearGradient>
      </AnimatedPressable>
    </SafeAreaView>
  );
}
