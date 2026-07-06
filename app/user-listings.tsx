import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type ListingItem = {
  id: number;
  title: string;
  location?: any;
  photos?: string[];
  rentRange?: string;
  budget?: string;
  bhk?: string;
  roomType?: string;
  type: 'property' | 'roommate';
};

export default function UserListingsScreen() {
  const { userId, userName } = useLocalSearchParams<{ userId: string; userName: string }>();
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [activeTab, setActiveTab] = useState<'property' | 'roommate'>('property');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) fetchUserAds();
  }, [userId]);

  async function fetchUserAds() {
    try {
      setLoading(true);

      // Fetch Properties
      const { data: properties } = await supabase
        .from('property_ads')
        .select('id, title, location, rentRange, bhk, photos')
        .eq('user_id', userId);

      // Fetch Roommates
      const { data: roommates } = await supabase
        .from('roommate_ads')
        .select('id, title, location, budget, roomType, photos')
        .eq('user_id', userId);

      const normalizedProps = (properties ?? []).map(p => ({ ...p, type: 'property' as const }));
      const normalizedRooms = (roommates ?? []).map(r => ({ ...r, type: 'roommate' as const }));

      setListings([...normalizedProps, ...normalizedRooms]);
    } catch (err) {
      console.error('Error loading portfolio:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredData = listings.filter(item => item.type === activeTab);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 px-4 pt-16">
      <View className="flex-row items-center gap-3 mb-5">
        <Pressable onPress={() => router.back()} className="h-10 w-10 bg-white items-center justify-center rounded-xl border border-slate-100 shadow-xs">
          <Ionicons name="chevron-back" size={18} color="#1e293b" />
        </Pressable>
        <View>
          <Text className="text-xl font-black text-slate-900 tracking-tight">{userName || 'User Portfolio'}</Text>
          <Text className="text-xs text-slate-400 font-medium">All active marketplace listings</Text>
        </View>
      </View>

      <View className="flex-row p-1 bg-slate-200/60 rounded-2xl mb-5">
        <Pressable 
          onPress={() => setActiveTab('property')} 
          className={`flex-1 py-2.5 items-center rounded-xl ${activeTab === 'property' ? 'bg-white shadow-xs' : ''}`}
        >
          <Text className={`text-xs font-bold ${activeTab === 'property' ? 'text-slate-900' : 'text-slate-500'}`}>Properties</Text>
        </Pressable>
        <Pressable 
          onPress={() => setActiveTab('roommate')} 
          className={`flex-1 py-2.5 items-center rounded-xl ${activeTab === 'roommate' ? 'bg-white shadow-xs' : ''}`}
        >
          <Text className={`text-xs font-bold ${activeTab === 'roommate' ? 'text-slate-900' : 'text-slate-500'}`}>Roommates</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable 
            onPress={() => router.push(`/${item.type}/${item.id}` as any)}
            className="mb-3 flex-row p-3 bg-white border border-slate-100 rounded-2xl items-center shadow-xs"
          >
            <Image 
              source={item.photos?.[0]} 
              style={{ width: 72, height: 72, borderRadius: 12, backgroundColor: '#f1f5f9' }} 
              contentFit="cover"
            />
            <View className="flex-1 px-3">
              <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>{item.title}</Text>
              <Text className="text-xs text-slate-400 mt-0.5" numberOfLines={1}>
                {typeof item.location === 'object' ? item.location?.address : item.location}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={14} color="#cbd5e1" />
          </Pressable>
        )}
        ListEmptyComponent={() => (
          <View className="items-center justify-center py-20">
            <Ionicons name="folder-open-outline" size={32} color="#cbd5e1" />
            <Text className="text-slate-400 text-xs mt-2 font-medium">No active listings.</Text>
          </View>
        )}
      />
    </View>
  );
}