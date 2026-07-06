import { useState } from 'react';
import { Alert, Pressable, Text, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { supabase } from '@/lib/supabase';

type LogoutButtonProps = {
  /** Show a confirmation alert before signing out. Default: true */
  confirm?: boolean;
};

export default function LogoutButton({ confirm = true }: LogoutButtonProps) {
  const [loading, setLoading] = useState(false);

  async function performLogout() {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace('/auth');
    } catch (error: any) {
      Alert.alert('Logout failed', error.message);
    } finally {
      setLoading(false);
    }
  }

  function handlePress() {
    if (!confirm) {
      performLogout();
      return;
    }

    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: performLogout },
    ]);
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={loading}
      className="h-14 rounded-2xl border border-red-200 bg-red-50 items-center justify-center flex-row gap-2 active:opacity-80"
    >
      {loading ? (
        <ActivityIndicator color="#dc2626" />
      ) : (
        <>
          <Ionicons name="log-out-outline" size={18} color="#dc2626" />
          <Text className="text-red-600 font-bold text-base">Log Out</Text>
        </>
      )}
    </Pressable>
  );
}
