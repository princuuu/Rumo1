import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type Conversation = {
  id: string;
  ad_title: string | null;
  ad_type: 'property' | 'roommate';
  owner_id: string;
  requester_id: string;
  last_message: string | null;
  last_message_at: string;
};

export default function ChatsScreen() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [myId, setMyId] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setMyId(user.id);

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .or(`owner_id.eq.${user.id},requester_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      console.warn('Failed to load conversations:', error.message);
    } else {
      setConversations(data ?? []);
    }
    setLoading(false);
  }, []);

  // Refresh every time the tab regains focus, so a new chat or new
  // message shows up without needing a manual pull-to-refresh.
  useFocusEffect(
    useCallback(() => {
      fetchConversations();
    }, [fetchConversations])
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
      <Text className="text-2xl font-extrabold text-slate-900">Chats</Text>
      <Text className="mb-6 text-sm text-slate-500">Conversations about listings you're interested in</Text>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ flexGrow: conversations.length === 0 ? 1 : 0 }}
        renderItem={({ item }) => {
          const isOwner = item.owner_id === myId;
          return (
            <Pressable
              onPress={() => router.push(`/chat/${item.id}`)}
              className="mb-3 flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-brand-50">
                <Ionicons
                  name={item.ad_type === 'property' ? 'home-outline' : 'people-outline'}
                  size={20}
                  color={AppTheme.colors.primary}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>
                  {item.ad_title ?? 'Listing'}
                </Text>
                <Text className="mt-0.5 text-xs text-slate-500" numberOfLines={1}>
                  {item.last_message ?? (isOwner ? 'Someone messaged you' : 'Say hello 👋')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={AppTheme.colors.textMuted} />
            </Pressable>
          );
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center">
            <Ionicons name="chatbubbles-outline" size={40} color={AppTheme.colors.textMuted} />
            <Text className="mt-3 text-slate-400">No conversations yet</Text>
            <Text className="mt-1 text-center text-xs text-slate-400">
              Chat with a listing owner to start one
            </Text>
          </View>
        )}
      />
    </View>
  );
}
