import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, Pressable, Dimensions, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';
import { startChat } from '@/lib/start-chat';

type RoommateAdDetail = {
  id: number;
  title: string;
  photos?: string[];
  location?: { address?: string };
  budget?: string;
  roomType?: string;
  moveIn?: string;
  stayDuration?: string;
  occupation?: string;
  workSchedule?: string;
  lifestyle?: string;
  smoking?: string;
  drinking?: string;
  diet?: string;
  pets?: string;
  guests?: string;
  cleanliness?: string;
  socialVibe?: string;
  genderPreference?: string;
  ageGroup?: string;
  amenities?: string[];
  user_id?: string;
  profiles?: {
    full_name: string | null;
  } | null;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const DETAIL_ROWS: { key: keyof RoommateAdDetail; label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }[] = [
  { key: 'occupation', label: 'Occupation', icon: 'briefcase-outline', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { key: 'workSchedule', label: 'Work Schedule', icon: 'time-outline', color: 'text-amber-600', bg: 'bg-amber-50' },
  { key: 'lifestyle', label: 'Daily Rhythm', icon: 'sunny-outline', color: 'text-orange-600', bg: 'bg-orange-50' },
  { key: 'smoking', label: 'Smoking', icon: 'flame-outline', color: 'text-rose-600', bg: 'bg-rose-50' },
  { key: 'drinking', label: 'Drinking', icon: 'wine-outline', color: 'text-purple-600', bg: 'bg-purple-50' },
  { key: 'diet', label: 'Diet', icon: 'restaurant-outline', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { key: 'pets', label: 'Pets', icon: 'paw-outline', color: 'text-teal-600', bg: 'bg-teal-50' },
  { key: 'guests', label: 'Guests', icon: 'people-outline', color: 'text-blue-600', bg: 'bg-blue-50' },
  { key: 'cleanliness', label: 'Cleanliness', icon: 'sparkles-outline', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { key: 'socialVibe', label: 'Social Vibe', icon: 'happy-outline', color: 'text-fuchsia-600', bg: 'bg-fuchsia-50' },
  { key: 'genderPreference', label: 'Preference', icon: 'male-female-outline', color: 'text-pink-600', bg: 'bg-pink-50' },
  { key: 'ageGroup', label: 'Age Group', icon: 'calendar-outline', color: 'text-violet-600', bg: 'bg-violet-50' },
  { key: 'stayDuration', label: 'Stay Duration', icon: 'hourglass-outline', color: 'text-sky-600', bg: 'bg-sky-50' },
];

export default function RoommateDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ad, setAd] = useState<RoommateAdDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    const syncChannel = supabase.channel('global-app-sync')
      .on('broadcast', { event: 'listing-deleted' }, (payload) => {
        const { deletedId, variant } = payload.payload || {};
        if (variant === 'roommate' && String(deletedId) === String(id)) {
          Alert.alert("Listing Removed", "This post is no longer available.", [
            { text: "OK", onPress: () => router.back() }
          ]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(syncChannel); };
  }, [id]);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        setLoading(true);
        
        // Split Query Fix to handle missing Foreign Keys safely
        const { data: adData, error: adError } = await supabase
          .from('roommate_ads')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (adError) throw adError;

        if (adData) {
          if (adData.user_id) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', adData.user_id)
              .maybeSingle();
            
            setAd({
              ...adData,
              profiles: profileData ? { full_name: profileData.full_name } : null
            });
          } else {
            setAd({ ...adData, profiles: null });
          }
        }
      } catch (error) {
        console.error('Error fetching ad detail safely:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchAd();
  }, [id]);

  async function handleChat() {
    if (!ad?.user_id) return;

    setStartingChat(true);
    const { conversationId, error } = await startChat({
      adId: ad.id,
      adType: 'roommate',
      adTitle: ad.title,
      ownerId: ad.user_id,
    });
    setStartingChat(false);

    if (error === 'not_authenticated') {
      Alert.alert('Login required', 'Please log in to message this person.', [
        { text: 'Log in', onPress: () => router.push('/auth') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    if (error === 'own_listing') {
      Alert.alert("That's your ad", "You can't start a chat on your own listing.");
      return;
    }

    if (!conversationId) {
      Alert.alert('Could not start chat', 'Please try again in a moment.');
      return;
    }

    router.push(`/chat/${conversationId}`);
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  if (!ad) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <View className="h-16 w-16 bg-slate-50 items-center justify-center rounded-2xl mb-4">
          <Ionicons name="alert-circle-outline" size={32} color="#94a3b8" />
        </View>
        <Text className="text-lg font-black text-slate-900 tracking-tight">Post Not Found</Text>
        <Text className="mt-1 text-center text-slate-400 text-sm max-w-[240px]">
          This ad has been removed or is no longer hosted on our servers.
        </Text>
        <Pressable onPress={() => router.back()} className="mt-6 rounded-2xl bg-slate-900 px-6 py-3.5 shadow-sm active:opacity-90">
          <Text className="font-bold text-white text-sm">Return to Feed</Text>
        </Pressable>
      </View>
    );
  }

  const photos = ad.photos ?? [];
  const posterName = ad.profiles?.full_name || 'Rumo Member';

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {/* Main Header Media View */}
        <View style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.85 }} className="bg-slate-900 relative">
          {photos[0] ? (
            <Image
              source={photos[0]}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
            />
          ) : (
            <View className="flex-1 items-center justify-center bg-slate-100">
              <Ionicons name="person-outline" size={48} color="#94a3b8" />
            </View>
          )}

          <Pressable
            onPress={() => router.back()}
            className="absolute left-5 top-14 h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-md active:scale-95 transition"
          >
            <Ionicons name="chevron-back" size={20} color="#0f172a" />
          </Pressable>
        </View>

        {/* Horizontal Supporting Gallery Layout */}
        {photos.length > 1 && (
          <View className="bg-white pb-3 pt-4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
              {photos.slice(1).map((uri, i) => (
                <Image
                  key={i}
                  source={uri}
                  style={{ width: 80, height: 80, borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#f1f5f9' }}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Core Metadata Segment Wrapper */}
        <View className="bg-white px-5 pt-5 pb-6 rounded-b-[36px] shadow-sm border-b border-slate-100">
          <Text className="text-2xl font-black text-slate-900 tracking-tight leading-8">{ad.title}</Text>

          <View className="mt-2 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={14} color="#94a3b8" />
            <Text className="text-xs text-slate-400 font-semibold">{ad.location?.address ?? 'Location not set'}</Text>
          </View>

          <View className="mt-4 flex-row flex-wrap gap-2">
            {ad.budget && (
              <View className="rounded-xl bg-indigo-50/70 px-3 py-1.5 border border-indigo-100/30">
                <Text className="text-xs font-black text-indigo-600">{ad.budget}</Text>
              </View>
            )}
            {ad.roomType && (
              <View className="rounded-xl bg-slate-50 px-3 py-1.5 border border-slate-100">
                <Text className="text-xs font-bold text-slate-600">{ad.roomType}</Text>
              </View>
            )}
            {ad.moveIn && (
              <View className="rounded-xl bg-emerald-50/70 px-3 py-1.5 border border-emerald-100/30">
                <Text className="text-xs font-bold text-emerald-600">Available {ad.moveIn}</Text>
              </View>
            )}
          </View>

          {/* Interactive User Info Component Block */}
          <Pressable 
            onPress={() => router.push({ 
              pathname: '/user-listings', 
              params: { userId: ad.user_id, userName: posterName } 
            })}
            className="mt-5 flex-row items-center justify-between p-4 bg-slate-50/70 border border-slate-100 rounded-2xl active:opacity-80"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 bg-indigo-600 rounded-xl items-center justify-center shadow-sm shadow-indigo-200">
                <Ionicons name="person" size={15} color="white" />
              </View>
              <View>
                <Text className="text-slate-900 font-black text-sm tracking-tight">{posterName}</Text>
                <Text className="text-slate-400 text-[11px] font-medium mt-0.5">Tap to explore all their active posts</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#4f46e5" />
          </Pressable>
        </View>

        {/* Bento Lifestyle Matrix Grid */}
        <View className="px-5 mt-6">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Lifestyle Blueprint</Text>
          <View className="flex-row flex-wrap">
            {DETAIL_ROWS.filter((row) => ad[row.key]).map((row) => (
              <View
                key={row.key}
                style={{ width: (SCREEN_WIDTH - 40 - 12) / 2 }}
                className="bg-white border border-slate-100 rounded-2xl p-3.5 mb-3 mr-3 shadow-xs"
              >
                <View className="flex-row items-center gap-2">
                  <View className={`h-6 w-6 ${row.bg} rounded-lg items-center justify-center`}>
                    <Ionicons name={row.icon} size={12} className={row.color} />
                  </View>
                  <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">{row.label}</Text>
                </View>
                <Text className="mt-2.5 text-sm font-black text-slate-800" numberOfLines={1}>
                  {String(ad[row.key])}
                </Text>
              </View>
            ))}
          </View>

          {/* Tailored Amenities Badges */}
          {ad.amenities && ad.amenities.length > 0 && (
            <View className="mt-4">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Included Perks</Text>
              <View className="flex-row flex-wrap gap-2">
                {ad.amenities.map((amenity) => (
                  <View key={amenity} className="rounded-xl bg-white border border-slate-100 px-3.5 py-2 shadow-xs">
                    <Text className="text-xs font-bold text-slate-700">{amenity}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Bottom Fixed Communication Deck */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-slate-100/80 bg-white px-5 pb-8 pt-4 shadow-xl shadow-slate-900">
        <Pressable
          onPress={handleChat}
          disabled={startingChat}
          className="flex-row items-center justify-center gap-2 rounded-2xl bg-indigo-600 h-14 active:opacity-90 shadow-md shadow-indigo-200"
        >
          {startingChat ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="chatbubble-ellipses" size={18} color="#fff" />
              <Text className="text-base font-black text-white tracking-tight">Open Secure Chat Room</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}