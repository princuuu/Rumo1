  import { useEffect, useState } from 'react';
  import { View, Text, Pressable, Image, ActivityIndicator } from 'react-native';
  import { supabase } from '@/lib/supabase';
  import { AppTheme } from '@/constants/theme';
  import { Ionicons } from '@expo/vector-icons';
  import { router } from 'expo-router';

  export default function ProfileScreen() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      async function getUser() {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        setLoading(false);
      }
      getUser();
    }, []);

    if (loading) {
      return (
        <View className="flex-1 items-center justify-center bg-white">
          <ActivityIndicator size="large" color={AppTheme.colors.primary} />
        </View>
      );
    }

    if (!user) {
      return (
        <View className="flex-1 bg-white px-6 pt-20 items-center justify-center">
          <View>
            <View className="h-24 w-24 rounded-full bg-slate-100 items-center justify-center mb-6">
              <Ionicons name="person-outline" size={48} color={AppTheme.colors.textMuted} />
            </View>
            <Text className="text-2xl font-extrabold text-slate-900 text-center">Welcome to Rumo</Text>
            <Text className="mt-2 text-center text-slate-500 mb-8">Login to manage your ads and preferences</Text>
            
            <Pressable 
              onPress={() => router.push('/login')}
              className="w-full py-4 rounded-3xl bg-brand-600 items-center shadow-lg"
            >
              <Text className="text-white font-bold text-lg">Login / Sign Up</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return (
      <View className="flex-1 bg-slate-50 px-6 pt-16">
        <View>
          <View className="flex-row items-center gap-4 mb-8">
            <View className="h-20 w-20 rounded-full bg-brand-100 overflow-hidden border-2 border-white shadow-sm">
              <Image 
                source={{ uri: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}` }} 
                className="h-full w-full"
              />
            </View>
            <View>
              <Text className="text-xl font-extrabold text-slate-900">{user.email}</Text>
              <Text className="text-sm text-slate-500">Verified Member</Text>
            </View>
          </View>

          <View className="gap-4">
            <ProfileItem icon="settings-outline" label="Account Settings" onPress={() => router.push('/settings')} />
            <ProfileItem icon="notifications-outline" label="Notifications" onPress={() => router.push('/notifications')} />
            <ProfileItem icon="heart-outline" label="Saved Listings" onPress={() => router.push('/saved-listings')} />
            <ProfileItem 
              icon="log-out-outline" 
              label="Sign Out" 
              onPress={async () => {
                await supabase.auth.signOut();
                router.replace('/login');
              }}
              variant="danger"
            />
          </View>
        </View>
      </View>
    );
  }

  function ProfileItem({ icon, label, onPress, variant = 'default' }: any) {
    return (
      <Pressable 
        onPress={onPress}
        className={`flex-row items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-sm`}
      >
        <View className="flex-row items-center gap-3">
          <Ionicons name={icon} size={22} color={variant === 'danger' ? '#ef4444' : AppTheme.colors.text} />
          <Text className={`text-base font-medium ${variant === 'danger' ? 'text-red-500' : 'text-slate-800'}`}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={AppTheme.colors.textMuted} />
      </Pressable>
    );
  }
