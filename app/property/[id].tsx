import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, Pressable, Dimensions, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';
import { startChat } from '@/lib/start-chat';

type PropertyAdDetail = {
  id: number;
  title: string;
  photos?: string[];
  location?: { address?: string };
  rentRange?: string;
  bhk?: string;
  deposit?: string;
  furnishing?: string;
  preferredTenant?: string;
  availability?: string;
  amenities?: string[];
  description?: string;
  user_id?: string;
  profiles?: {
    full_name: string | null;
  } | null;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ad, setAd] = useState<PropertyAdDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    const syncChannel = supabase.channel('global-app-sync')
      .on('broadcast', { event: 'listing-deleted' }, (payload) => {
        const { deletedId, variant } = payload.payload || {};
        if (variant === 'property' && String(deletedId) === String(id)) {
          Alert.alert("Listing Removed", "This property post is no longer available.", [
            { text: "OK", onPress: () => router.back() }
          ]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(syncChannel); };
  }, [id]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);

        // Split Query Fix to handle missing Foreign Keys safely
        const { data: propData, error: propError } = await supabase
          .from('property_ads')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (propError) throw propError;

        if (propData) {
          if (propData.user_id) {
            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', propData.user_id)
              .maybeSingle();

            setAd({
              ...propData,
              profiles: profileData ? { full_name: profileData.full_name } : null
            });
          } else {
            setAd({ ...propData, profiles: null });
          }
        }
      } catch (error) {
        console.error('Error pulling property details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProperty();
  }, [id]);

  async function handleChat() {
    if (!ad?.user_id) return;

    setStartingChat(true);
    const { conversationId, error } = await startChat({
      adId: ad.id,
      adType: 'property',
      adTitle: ad.title,
      ownerId: ad.user_id,
    });
    setStartingChat(false);

    if (error === 'not_authenticated') {
      Alert.alert('Authentication Required', 'Please create an account or sign in to contact the host.', [
        { text: 'Log In', onPress: () => router.push('/auth') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    if (error === 'own_listing') {
      Alert.alert('Your Listing', "This property was posted by you. You can't chat with yourself!");
      return;
    }

    if (!conversationId) {
      Alert.alert('Error', 'Could not open chat channel right now. Try again shortly.');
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
          <Ionicons name="business-outline" size={32} color="#94a3b8" />
        </View>
        <Text className="text-lg font-black text-slate-900 tracking-tight">Property Untraceable</Text>
        <Text className="mt-1 text-center text-slate-400 text-sm max-w-[240px]">
          This listing was pulled down by the owner or has expired.
        </Text>
        <Pressable onPress={() => router.back()} className="mt-6 rounded-2xl bg-slate-900 px-6 py-3.5 active:opacity-90">
          <Text className="font-bold text-white text-sm">Back to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

  const photos = ad.photos ?? [];
  const ownerName = ad.profiles?.full_name || 'Rumo Landlord';

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {/* Hero Gallery Slider Header */}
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
              <Ionicons name="business-outline" size={48} color="#94a3b8" />
            </View>
          )}

          <Pressable
            onPress={() => router.back()}
            className="absolute left-5 top-14 h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-md active:scale-95"
          >
            <Ionicons name="chevron-back" size={20} color="#0f172a" />
          </Pressable>
        </View>

        {/* Supporting Thumbnails */}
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

        {/* Core Financial & Config Metadata Panel */}
        <View className="bg-white px-5 pt-5 pb-6 rounded-b-[36px] shadow-sm border-b border-slate-100">
          <Text className="text-2xl font-black text-slate-900 tracking-tight leading-8">{ad.title}</Text>

          <View className="mt-2 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={14} color="#94a3b8" />
            <Text className="text-xs text-slate-400 font-semibold">{ad.location?.address ?? 'Address unmapped'}</Text>
          </View>

          <View className="mt-4 flex-row flex-wrap gap-2">
            {ad.rentRange && (
              <View className="rounded-xl bg-rose-50/70 px-3 py-1.5 border border-rose-100/30">
                <Text className="text-xs font-black text-rose-600">{ad.rentRange} / month</Text>
              </View>
            )}
            {ad.bhk && (
              <View className="rounded-xl bg-slate-50 px-3 py-1.5 border border-slate-100">
                <Text className="text-xs font-bold text-slate-600">{ad.bhk}</Text>
              </View>
            )}
            {ad.furnishing && (
              <View className="rounded-xl bg-amber-50/70 px-3 py-1.5 border border-amber-100/30">
                <Text className="text-xs font-bold text-amber-600">{ad.furnishing}</Text>
              </View>
            )}
          </View>

          {/* Interactive User Profile Hook Component */}
          <Pressable 
            onPress={() => router.push({ 
              pathname: '/user-listings', 
              params: { userId: ad.user_id, userName: ownerName } 
            })}
            className="mt-5 flex-row items-center justify-between p-4 bg-slate-50/70 border border-slate-100 rounded-2xl active:opacity-85"
          >
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 bg-rose-500 rounded-xl items-center justify-center shadow-sm shadow-rose-200">
                <Ionicons name="business" size={15} color="white" />
              </View>
              <View>
                <Text className="text-slate-900 font-black text-sm tracking-tight">{ownerName}</Text>
                <Text className="text-slate-400 text-[11px] font-medium mt-0.5">Tap to view all property offers by this host</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#e11d48" />
          </Pressable>
        </View>

        {/* Property Specific Bento Details */}
        <View className="px-5 mt-6">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Lease Terms</Text>
          <View className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs flex-row flex-wrap">
            <BentoDetailItem label="Security Deposit" value={ad.deposit} icon="wallet-outline" color="text-emerald-600" bg="bg-emerald-50" />
            <BentoDetailItem label="Preferred Tenant" value={ad.preferredTenant} icon="people-outline" color="text-blue-600" bg="bg-blue-50" />
            <BentoDetailItem label="Availability" value={ad.availability} icon="calendar-outline" color="text-violet-600" bg="bg-violet-50" />
          </View>

          {/* Description Block */}
          {ad.description && (
            <View className="mt-6">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-1">Overview</Text>
              <View className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs">
                <Text className="text-slate-600 text-sm leading-6 font-medium">{ad.description}</Text>
              </View>
            </View>
          )}

          {/* Amenities Grid */}
          {ad.amenities && ad.amenities.length > 0 && (
            <View className="mt-6">
              <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">Property Perks</Text>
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

      {/* Fixed Communication Footer Deck */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-slate-100/80 bg-white px-5 pb-8 pt-4 shadow-xl">
        <Pressable
          onPress={handleChat}
          disabled={startingChat}
          className="flex-row items-center justify-center gap-2 rounded-2xl bg-rose-500 h-14 active:opacity-95 shadow-md shadow-rose-200"
        >
          {startingChat ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
              <Text className="text-base font-black text-white tracking-tight">Contact Host Directly</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function BentoDetailItem({ label, value, icon, color, bg }: any) {
  return (
    <View className="w-1/2 p-1.5">
      <View className="bg-slate-50/60 rounded-2xl p-3 border border-slate-100/40 min-h-[68px] justify-center">
        <View className="flex-row items-center gap-1.5">
          <View className={`h-6 w-6 ${bg} rounded-md items-center justify-center`}><Ionicons name={icon} size={12} className={color} /></View>
          <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wide">{label}</Text>
        </View>
        <Text className="text-slate-800 font-black text-xs mt-2 px-0.5" numberOfLines={1}>{value || 'Contact Host'}</Text>
      </View>
    </View>
  );
}