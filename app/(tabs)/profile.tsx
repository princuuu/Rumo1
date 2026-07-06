import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Alert,
  ScrollView,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';
import LogoutButton from '@/components/LogoutButton';

type ProfileDetails = {
  full_name: string | null; // 👈 Captured to ensure display robustness
  age: number | null;
  gender: string | null;
  city: string | null;
  occupation: string | null;
};

type AggregatedAd = {
  id: number;
  title: string;
  priceString?: string;
  variant: 'roommate' | 'property';
  subtitle?: string;
};

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [details, setDetails] = useState<ProfileDetails | null>(null);
  const [userAds, setUserAds] = useState<AggregatedAd[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDataMatrix = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        setUser(null);
        setLoading(false);
        setTimeout(() => router.replace('/auth'), 0);
        return;
      }

      const authUser = session.user;
      setUser(authUser);

      // Concurrent retrieval across profiles, roommates, and properties tables
      const [profileRes, roommatesRes, propertiesRes] = await Promise.all([
        supabase.from('profiles').select('full_name, age, gender, city, occupation').eq('id', authUser.id).maybeSingle(),
        supabase.from('roommate_ads').select('id, title, budget, roomType').eq('user_id', authUser.id),
        supabase.from('property_ads').select('id, title, rentRange, bhk').eq('user_id', authUser.id)
      ]);

      if (profileRes.data) setDetails(profileRes.data);

      const combined: AggregatedAd[] = [];
      if (roommatesRes.data) {
        roommatesRes.data.forEach(ad => combined.push({
          id: ad.id,
          title: ad.title,
          priceString: ad.budget,
          variant: 'roommate',
          subtitle: ad.roomType
        }));
      }
      if (propertiesRes.data) {
        propertiesRes.data.forEach(ad => combined.push({
          id: ad.id,
          title: ad.title || 'Untitled Property',
          priceString: ad.rentRange,
          variant: 'property',
          subtitle: ad.bhk
        }));
      }
      setUserAds(combined);

    } catch (err) {
      console.error("Profile compilation error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDataMatrix();
  }, [loadDataMatrix]);

  const handleDeleteItem = (targetId: number, variant: 'roommate' | 'property') => {
    Alert.alert(
      "Confirm Deletion",
      `Are you sure you want to pull down this active ${variant} post?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const table = variant === 'roommate' ? 'roommate_ads' : 'property_ads';
            const { error } = await supabase.from(table).delete().eq('id', targetId);
            
            if (error) {
              Alert.alert("Execution Error", "Could not safely drop entry.");
              return;
            }

            setUserAds(prev => prev.filter(item => !(item.id === targetId && item.variant === variant)));

            const syncChannel = supabase.channel('global-app-sync');
            syncChannel.subscribe((status) => {
              if (status === 'SUBSCRIBED') {
                syncChannel.send({
                  type: 'broadcast',
                  event: 'listing-deleted',
                  payload: { deletedId: targetId, variant },
                }).then(() => supabase.removeChannel(syncChannel));
              }
            });
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  // Fallback chain for identifying names: metadata string -> profiles row entry -> explicit email segment -> Default
  const rawDisplayName = user?.user_metadata?.full_name || details?.full_name || user?.email?.split('@')[0];
  const formattedName = rawDisplayName ? rawDisplayName.trim() : 'Rumo Member';
  const initialLetter = formattedName.charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-slate-50" contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Top Banner Branding Area */}
      <View className="bg-white px-6 pb-8 pt-16 rounded-b-[40px] shadow-sm border-b border-slate-100 items-center">
        <View className="h-24 w-24 rounded-full bg-indigo-50 items-center justify-center border-4 border-slate-50 shadow-sm">
          <Text className="text-3xl font-black text-indigo-600">{initialLetter}</Text>
        </View>
        <Text className="mt-4 text-2xl font-black text-slate-900 tracking-tight text-center">{formattedName}</Text>
        <Text className="mt-1 text-slate-400 font-medium text-xs">{user?.email}</Text>
      </View>

      <View className="px-5 mt-6">
        {/* Bento Grid Analytics Row */}
        <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Identity Blueprint</Text>
        <View className="bg-white rounded-3xl p-2 border border-slate-100 shadow-sm flex-row flex-wrap">
          <BentoTile label="Age Metric" value={details?.age?.toString()} icon="calendar-outline" color="text-indigo-600" bg="bg-indigo-50" />
          <BentoTile label="Gender Identity" value={details?.gender} icon="body-outline" color="text-pink-600" bg="bg-pink-50" />
          <BentoTile label="Base Station" value={details?.city} icon="location-outline" color="text-emerald-600" bg="bg-emerald-50" />
          <BentoTile label="Professional Role" value={details?.occupation} icon="briefcase-outline" color="text-amber-600" bg="bg-amber-50" />
        </View>

        {/* Aggregated Ads Control List */}
        <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-6 mb-3 px-1">Your Active Content ({userAds.length})</Text>
        {userAds.length === 0 ? (
          <View className="bg-white rounded-2xl p-6 border border-dashed border-slate-200 items-center justify-center">
            <Ionicons name="add-circle-outline" size={28} color="#cbd5e1" />
            <Text className="text-slate-400 text-xs font-medium mt-1">No active listings running under your identity.</Text>
          </View>
        ) : (
          userAds.map((item, idx) => (
            <Animated.View entering={FadeInDown.delay(idx * 40)} key={`${item.variant}-${item.id}`} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex-row items-center justify-between mb-2">
              <View className="flex-1 pr-3">
                <View className="flex-row items-center gap-1.5">
                  <View className={`px-1.5 py-0.5 rounded ${item.variant === 'roommate' ? 'bg-indigo-50' : 'bg-rose-50'}`}>
                    <Text className={`text-[9px] font-bold uppercase ${item.variant === 'roommate' ? 'text-indigo-600' : 'text-rose-600'}`}>{item.variant}</Text>
                  </View>
                  <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>{item.title}</Text>
                </View>
                <Text className="text-xs text-slate-400 mt-0.5 font-medium">{item.subtitle} • <Text className="text-emerald-600 font-semibold">{item.priceString || 'Flexible'}</Text></Text>
              </View>
              <Pressable onPress={() => handleDeleteItem(item.id, item.variant)} className="h-9 w-9 bg-slate-50 rounded-xl items-center justify-center active:bg-rose-50">
                <Ionicons name="trash-outline" size={15} color="#94a3b8" />
              </Pressable>
            </Animated.View>
          ))
        )}

        <View className="mt-8"><LogoutButton /></View>
      </View>
    </ScrollView>
  );
}

function BentoTile({ label, value, icon, color, bg }: any) {
  return (
    <View className="w-1/2 p-1">
      <View className="bg-slate-50/60 rounded-2xl p-3 border border-slate-100/40 min-h-[70px]">
        <View className="flex-row items-center gap-2">
          <View className={`h-6 w-6 ${bg} rounded-md items-center justify-center`}><Ionicons name={icon} size={12} className={color} /></View>
          <Text className="text-slate-400 text-[11px] font-semibold">{label}</Text>
        </View>
        <Text className="text-slate-800 font-bold text-xs mt-2 px-0.5" numberOfLines={1}>{value || 'Unset'}</Text>
      </View>
    </View>
  );
}