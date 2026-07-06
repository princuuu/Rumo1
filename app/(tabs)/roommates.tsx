import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type RoommateAd = {
  id: number;
  title: string;
  budget?: string;
  roomType?: string;
  moveIn?: string;
  photos?: string[];
  location?: {
    address?: string;
  };
};

const CARD_HEIGHT = 124;
const IMAGE_SIZE = 96;

function RoommateCard({ item, index }: { item: RoommateAd; index: number }) {
  const thumbnail = item.photos?.[0];

  return (
    <Pressable onPress={() => router.push(`/roommate/${item.id}`)}>
      <Animated.View
        entering={FadeInDown.delay(Math.min(index, 8) * 60)
          .duration(420)
          .springify()
          .damping(16)}
        style={{ height: CARD_HEIGHT }}
        className="mb-3 flex-row overflow-hidden rounded-3xl bg-white shadow-sm shadow-slate-200"
      >
        {/* Image — fixed-size, cached, decoded off the JS thread */}
        <View
          style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}
          className="m-3 mr-0 overflow-hidden rounded-2xl bg-slate-100"
        >
          {thumbnail ? (
            <Image
              source={thumbnail}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={150}
              cachePolicy="memory-disk"
              recyclingKey={String(item.id)}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Ionicons name="person-outline" size={28} color={AppTheme.colors.textMuted} />
            </View>
          )}
        </View>

        {/* Content */}
        <View className="flex-1 justify-center px-3 py-3">
          <Text
            className="text-base font-bold leading-5 text-slate-900"
            numberOfLines={1}
          >
            {item.title}
          </Text>

          <View className="mt-1 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={13} color={AppTheme.colors.textMuted} />
            <Text className="flex-1 text-xs text-slate-500" numberOfLines={1}>
              {item.location?.address ?? 'Location not set'}
            </Text>
          </View>

          <View className="mt-2 flex-row flex-wrap gap-1.5">
            {item.budget ? (
              <View className="rounded-full bg-indigo-50 px-2.5 py-1">
                <Text className="text-[11px] font-semibold text-indigo-600">{item.budget}</Text>
              </View>
            ) : null}
            {item.roomType ? (
              <View className="rounded-full bg-slate-100 px-2.5 py-1">
                <Text className="text-[11px] font-semibold text-slate-600">{item.roomType}</Text>
              </View>
            ) : null}
            {item.moveIn ? (
              <View className="rounded-full bg-emerald-50 px-2.5 py-1">
                <Text className="text-[11px] font-semibold text-emerald-600">{item.moveIn}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View className="items-center justify-center pr-4">
          <Ionicons name="chevron-forward" size={18} color={AppTheme.colors.textMuted} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function RoommatesScreen() {
  const [ads, setAds] = useState<RoommateAd[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Initial data fetch hook
  useEffect(() => {
    const fetchAds = async () => {
      try {
        setLoading(true);

        const { data, error } = await supabase
          .from('roommate_ads')
          .select('id, title, budget, roomType, moveIn, photos, location')
          .order('id', { ascending: false });

        if (error) throw error;

        setAds(data ?? []);
      } catch (error) {
        console.error('Error fetching ads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  // 2. Realtime Broadcast Listener: Catches deletions from ProfileScreen instantly
  useEffect(() => {
    const syncChannel = supabase.channel('global-app-sync')
      .on('broadcast', { event: 'listing-deleted' }, (payload) => {
        const deletedId = payload.payload?.deletedId;
        if (deletedId) {
          console.log(`[Sync] Roommates: Removing listing #${deletedId}`);
          setAds((prevAds) => prevAds.filter(ad => ad.id !== deletedId));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(syncChannel);
    };
  }, []);

  const renderItem = useCallback(
    ({ item, index }: { item: RoommateAd; index: number }) => (
      <RoommateCard item={item} index={index} />
    ),
    []
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: CARD_HEIGHT + 12, // card height + mb-3
      offset: (CARD_HEIGHT + 12) * index,
      index,
    }),
    []
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 px-4 pt-12">
      <Text className="text-2xl font-extrabold text-slate-900">Find Roommates</Text>
      <Text className="mb-6 text-sm text-slate-500">Discover people who match your vibe</Text>

      <FlatList
        data={ads}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{
          flexGrow: ads.length === 0 ? 1 : 0,
          paddingBottom: 24,
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center">
            <Ionicons name="people-outline" size={40} color={AppTheme.colors.textMuted} />
            <Text className="mt-3 text-slate-400">No roommate ads found</Text>
          </View>
        )}
      />
    </View>
  );
}