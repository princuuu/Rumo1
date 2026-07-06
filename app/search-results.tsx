import { useEffect, useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, FlatList, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type DiscoveredAd = {
  id: number;
  title: string;
  variant: 'roommate' | 'property';
  locationLabel: string;
  priceTag: string;
  badgeInfo?: string;
  thumbnail?: string;
};

export default function SearchResultsScreen() {
  // Pull the userId filtering parameter passed from the detail view routing step
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const [listings, setListings] = useState<DiscoveredAd[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserCollection = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Concurrent data aggregation from both tables matching the creator's user_id
      const [roommatesRes, propertiesRes] = await Promise.all([
        supabase.from('roommate_ads').select('id, title, location, budget, roomType, photos').eq('user_id', userId),
        supabase.from('property_ads').select('id, title, location, rentRange, bhk, photos').eq('user_id', userId)
      ]);

      const compiledCollection: DiscoveredAd[] = [];

      if (roommatesRes.data) {
        roommatesRes.data.forEach(ad => {
          compiledCollection.push({
            id: ad.id,
            title: ad.title || 'Roommate Finder',
            variant: 'roommate',
            locationLabel: ad.location?.address || 'Location Unset',
            priceTag: ad.budget || 'Flexible Price',
            badgeInfo: ad.roomType,
            thumbnail: ad.photos?.[0]
          });
        });
      }

      if (propertiesRes.data) {
        propertiesRes.data.forEach(ad => {
          compiledCollection.push({
            id: ad.id,
            title: ad.title || 'Untitled Property',
            variant: 'property',
            locationLabel: typeof ad.location === 'object' ? ad.location?.address : ad.location || 'Location Unset',
            priceTag: ad.rentRange || 'Flexible Price',
            badgeInfo: ad.bhk,
            thumbnail: ad.photos?.[0]
          });
        });
      }

      setListings(compiledCollection);
    } catch (err) {
      console.error('Error fetching collection:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUserCollection();
  }, [fetchUserCollection]);

  // Realtime safety sync layer: If an item is dropped from profile screen, automatically drop it from results list
  useEffect(() => {
    const syncChannel = supabase.channel('global-app-sync')
      .on('broadcast', { event: 'listing-deleted' }, (payload) => {
        const { deletedId, variant } = payload.payload || {};
        if (deletedId && variant) {
          setListings((prev) => prev.filter(item => !(item.id === deletedId && item.variant === variant)));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(syncChannel);
    };
  }, []);

  const handleCardNavigation = (item: DiscoveredAd) => {
    router.push(`/${item.variant}/${item.id}`);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header Bar */}
      <View className="bg-white border-b border-slate-100 pb-4 pt-14 px-4 flex-row items-center gap-3">
        <Pressable onPress={() => router.back()} className="h-10 w-10 bg-slate-50 rounded-full items-center justify-center active:bg-slate-100">
          <Ionicons name="chevron-back" size={20} color="#0f172a" />
        </Pressable>
        <View>
          <Text className="text-lg font-black text-slate-900 tracking-tight">Poster's Collection</Text>
          <Text className="text-slate-400 text-xs font-medium">All properties and flatmate posts by this user</Text>
        </View>
      </View>

      {/* Main Results Listing Feed */}
      <FlatList
        data={listings}
        keyExtractor={(item) => `${item.variant}-${item.id}`}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-32">
            <Ionicons name="folder-open-outline" size={48} color="#cbd5e1" />
            <Text className="text-slate-400 font-bold mt-4 text-sm">No Active Listings</Text>
            <Text className="text-slate-400 text-xs text-center px-6 mt-1">This author doesn't have any additional active public posts right now.</Text>
          </View>
        )}
        renderItem={({ item, index }) => (
          <Pressable onPress={() => handleCardNavigation(item)}>
            <Animated.View 
              entering={FadeInDown.delay(Math.min(index, 6) * 50).duration(350).springify().damping(18)}
              className="bg-white rounded-2xl p-3 mb-3 border border-slate-100 shadow-sm flex-row items-center gap-3"
            >
              {/* Media Preview Box */}
              <View className="h-20 w-20 bg-slate-100 rounded-xl overflow-hidden">
                {item.thumbnail ? (
                  <Image source={item.thumbnail} style={{ width: '100%', height: '100%' }} contentFit="cover" cachePolicy="memory-disk" />
                ) : (
                  <View className="flex-1 items-center justify-center">
                    <Ionicons name={item.variant === 'property' ? 'home-outline' : 'person-outline'} size={22} color="#94a3b8" />
                  </View>
                )}
              </View>

              {/* Card Meta Content Block */}
              <View className="flex-1">
                <View className="flex-row items-center gap-1.5">
                  <View className={`px-1.5 py-0.5 rounded ${item.variant === 'property' ? 'bg-rose-50' : 'bg-indigo-50'}`}>
                    <Text className={`text-[9px] font-black uppercase tracking-wide ${item.variant === 'property' ? 'text-rose-600' : 'text-indigo-600'}`}>
                      {item.variant}
                    </Text>
                  </View>
                  {item.badgeInfo ? (
                    <Text className="text-[11px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{item.badgeInfo}</Text>
                  ) : null}
                </View>

                <Text className="text-sm font-black text-slate-800 mt-1.5" numberOfLines={1}>{item.title}</Text>
                
                <View className="flex-row items-center gap-1 mt-1">
                  <Ionicons name="location-outline" size={12} color="#94a3b8" />
                  <Text className="text-xs text-slate-400 flex-1 font-medium" numberOfLines={1}>{item.locationLabel}</Text>
                </View>
              </View>

              {/* Cost Price Badge */}
              <View className="items-end pl-2">
                <Text className="text-xs font-black text-emerald-600">{item.priceTag}</Text>
                <Ionicons name="chevron-forward" size={14} color="#cbd5e1" className="mt-2" />
              </View>
            </Animated.View>
          </Pressable>
        )}
      />
    </View>
  );
}