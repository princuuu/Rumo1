import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

export default function ChatThreadScreen() {
  const { id: conversationId } = useLocalSearchParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [myId, setMyId] = useState<string | null>(null);
  const [adTitle, setAdTitle] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!conversationId) return;

    let channel: ReturnType<typeof supabase.channel> | null = null;

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setMyId(user?.id ?? null);

      const { data: convo } = await supabase
        .from('conversations')
        .select('ad_title')
        .eq('id', conversationId)
        .maybeSingle();
      setAdTitle(convo?.ad_title ?? null);

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) {
        console.warn('Failed to load messages:', error.message);
      } else {
        setMessages(data ?? []);
      }
      setLoading(false);

      // Live updates: any new row inserted into messages for this
      // conversation streams straight into state.
      channel = supabase
        .channel(`messages:${conversationId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`,
          },
          (payload) => {
            setMessages((prev) => [...prev, payload.new as Message]);
          }
        )
        .subscribe();
    };

    init();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    // Auto-scroll to bottom whenever a new message arrives.
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [messages.length]);

  const handleSend = useCallback(async () => {
    const body = draft.trim();
    if (!body || !myId || !conversationId) return;

    setSending(true);
    setDraft('');

    const { error } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: myId,
      body,
    });

    if (error) {
      console.warn('Failed to send message:', error.message);
    } else {
      await supabase
        .from('conversations')
        .update({ last_message: body, last_message_at: new Date().toISOString() })
        .eq('id', conversationId);
    }

    setSending(false);
  }, [draft, myId, conversationId]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-white"
    >
      {/* Header */}
      <View className="flex-row items-center gap-3 border-b border-slate-100 px-4 pb-3 pt-12">
        <Pressable onPress={() => router.back()} className="p-1">
          <Ionicons name="chevron-back" size={24} color={AppTheme.colors.text} />
        </Pressable>
        <Text className="flex-1 text-base font-bold text-slate-900" numberOfLines={1}>
          {adTitle ?? 'Chat'}
        </Text>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        renderItem={({ item }) => {
          const isMine = item.sender_id === myId;
          return (
            <View className={`mb-2.5 max-w-[80%] ${isMine ? 'self-end' : 'self-start'}`}>
              <View
                className={`rounded-2xl px-4 py-2.5 ${
                  isMine ? 'bg-brand-600' : 'bg-slate-100'
                }`}
              >
                <Text className={isMine ? 'text-white' : 'text-slate-900'}>{item.body}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center">
            <Ionicons name="chatbubble-ellipses-outline" size={36} color={AppTheme.colors.textMuted} />
            <Text className="mt-2 text-slate-400">Say hello 👋</Text>
          </View>
        )}
      />

      {/* Composer */}
      <View className="flex-row items-end gap-2 border-t border-slate-100 px-4 py-3">
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Type a message..."
          placeholderTextColor="#94A3B8"
          multiline
          className="max-h-28 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900"
        />
        <Pressable
          onPress={handleSend}
          disabled={sending || !draft.trim()}
          className="h-12 w-12 items-center justify-center rounded-full bg-brand-600 active:opacity-80 disabled:opacity-40"
        >
          {sending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="arrow-up" size={20} color="#fff" />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
