import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type Conversation = {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unseenCount: number;
  seen: boolean;
  online: boolean;
};

const conversations: Conversation[] = [
  {
    id: '1',
    name: 'Ananya Sharma',
    avatar: 'https://i.pravatar.cc/200?img=47',
    lastMessage: 'Is the flat available from next month?',
    time: '10:42 PM',
    unseenCount: 2,
    seen: false,
    online: true,
  },
  {
    id: '2',
    name: 'Rohit Mehra',
    avatar: 'https://i.pravatar.cc/200?img=12',
    lastMessage: 'Thanks! I will visit this weekend.',
    time: '9:18 PM',
    unseenCount: 0,
    seen: true,
    online: false,
  },
  {
    id: '3',
    name: 'Priya Nair',
    avatar: 'https://i.pravatar.cc/200?img=31',
    lastMessage: 'Can you share nearby metro details?',
    time: '8:05 PM',
    unseenCount: 1,
    seen: false,
    online: true,
  },
  {
    id: '4',
    name: 'Arjun Verma',
    avatar: 'https://i.pravatar.cc/200?img=69',
    lastMessage: 'Perfect, I have sent my ID proof.',
    time: 'Yesterday',
    unseenCount: 0,
    seen: true,
    online: false,
  },
  {
    id: '5',
    name: 'Neha Kapoor',
    avatar: 'https://i.pravatar.cc/200?img=24',
    lastMessage: 'Can we schedule a call at 7 PM?',
    time: 'Yesterday',
    unseenCount: 3,
    seen: false,
    online: true,
  },
];

export default function ChatListScreen() {
  const [query, setQuery] = useState('');

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (chat) => chat.name.toLowerCase().includes(q) || chat.lastMessage.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <FadeIn index={0}>
        <View className="px-5 pb-2 pt-2">
          <Text className="text-3xl font-extrabold text-slate-900">Messages</Text>
          <Text className="mt-1 text-sm text-slate-500">Recent conversations</Text>
        </View>
      </FadeIn>

      <FadeIn index={1}>
        <View className="mx-5 mb-3 flex-row items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3">
          <Ionicons name="search" size={18} color={AppTheme.colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            className="flex-1 text-slate-900"
            placeholder="Search chats"
            placeholderTextColor={AppTheme.colors.textMuted}
          />
        </View>
      </FadeIn>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={() => <View className="ml-16 h-px bg-slate-100" />}
        renderItem={({ item, index }) => (
          <FadeIn index={index + 2}>
            <AnimatedPressable
              className="flex-row items-center py-3.5"
              onPress={() => router.push('/chat')}>
              <View className="relative mr-3 h-14 w-14">
                <Image source={{ uri: item.avatar }} contentFit="cover" className="h-14 w-14 rounded-full" />
                {item.online ? (
                  <View className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                ) : null}
              </View>

              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text className="text-base font-bold text-slate-900">{item.name}</Text>
                  <Text className="text-xs font-medium text-slate-500">{item.time}</Text>
                </View>
                <View className="mt-1 flex-row items-center gap-2">
                  <Text
                    className={`flex-1 text-sm ${!item.seen ? 'font-semibold text-slate-900' : 'text-slate-500'}`}
                    numberOfLines={1}>
                    {item.lastMessage}
                  </Text>
                  {item.unseenCount > 0 ? (
                    <View className="min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5">
                      <Text className="text-[11px] font-bold text-white">{item.unseenCount}</Text>
                    </View>
                  ) : (
                    <Text className="text-xs text-slate-400">Seen</Text>
                  )}
                </View>
              </View>
            </AnimatedPressable>
          </FadeIn>
        )}
      />
    </SafeAreaView>
  );
}
