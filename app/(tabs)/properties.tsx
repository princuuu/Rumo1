import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type PropertyAd = {
  id: number;
  title?: string;
  location?: any;
  rentRange?: string;
  bhk?: string;
  photos?: string[];
};

const CARD_HEIGHT = 124;
const IMAGE_SIZE = 96;

function PropertyCard({ item, index }: { item: PropertyAd; index: number }) {
  const thumbnail = item.photos?.[0];
  const address =
    typeof item.location === 'object' ? item.location?.address : item.location || 'No location';

  return (
    <Pressable onPress={() => router.push(`/property/${item.id}`)}>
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
              <Ionicons name="home-outline" size={28} color={AppTheme.colors.textMuted} />
            </View>
          )}
        </View>

        {/* Content */}
        <View className="flex-1 justify-center px-3 py-3">
          <Text className="text-base font-bold leading-5 text-slate-900" numberOfLines={1}>
            {item.title || 'Untitled'}
          </Text>

          <View className="mt-1 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={13} color={AppTheme.colors.textMuted} />
            <Text className="flex-1 text-xs text-slate-500" numberOfLines={1}>
              {address}
            </Text>
          </View>

          <View className="mt-2 flex-row flex-wrap gap-1.5">
            {item.rentRange ? (
              <View className="rounded-full bg-rose-50 px-2.5 py-1">
                <Text className="text-[11px] font-semibold text-rose-600">{item.rentRange}</Text>
              </View>
            ) : null}
            {item.bhk ? (
              <View className="rounded-full bg-slate-100 px-2.5 py-1">
                <Text className="text-[11px] font-semibold text-slate-600">{item.bhk}</Text>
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

export default function PropertiesScreen() {
  const [ads, setAds] = useState<PropertyAd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAds();
  }, []);

  // Realtime Broadcast Listener: Syncs state across tabs instantaneously upon profile side removals
  useEffect(() => {
    const syncChannel = supabase.channel('global-app-sync')
      .on('broadcast', { event: 'listing-deleted' }, (payload) => {
        const deletedId = payload.payload?.deletedId;
        if (deletedId) {
          console.log(`[Sync] Properties: Sync-dropping target property listing #${deletedId}`);
          setAds((prevAds) => prevAds.filter(ad => ad.id !== deletedId));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(syncChannel);
    };
  }, []);

  async function fetchAds() {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('property_ads')
        .select('id, title, location, rentRange, bhk, photos')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setAds(data ?? []);
    } catch (error) {
      console.log('Property fetch error:', error);
      setAds([]);
    } finally {
      setLoading(false);
    }
  }

  const renderItem = useCallback(
    ({ item, index }: { item: PropertyAd; index: number }) => (
      <PropertyCard item={item} index={index} />
    ),
    []
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: CARD_HEIGHT + 12,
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
      <Text className="text-2xl font-extrabold text-slate-900">Available Properties</Text>
      <Text className="mb-6 text-sm text-slate-500">Find the perfect place to call home</Text>

      <FlatList
        data={ads}
        keyExtractor={(item, index) => (item?.id ? String(item.id) : String(index))}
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
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="home-outline" size={40} color={AppTheme.colors.textMuted} />
            <Text className="mt-3 text-slate-400">No property ads found</Text>
          </View>
        )}
      />
    </View>
  );
}