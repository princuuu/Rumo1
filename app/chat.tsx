import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { TypingIndicator } from '@/components/ui/typing-indicator';
import { AppTheme } from '@/constants/theme';

type ChatMessage = {
  id: string;
  text?: string;
  imageUri?: string;
  sender: 'me' | 'other';
  timestamp: string;
  seen?: boolean;
};

const seedMessages: ChatMessage[] = [
  { id: 'm1', sender: 'other', text: 'Hey! Is your 2 BHK still available?', timestamp: '10:02 PM' },
  { id: 'm2', sender: 'me', text: 'Yes, it is available from next week.', timestamp: '10:03 PM', seen: true },
  { id: 'm3', sender: 'other', text: 'Great! Can I visit tomorrow evening?', timestamp: '10:04 PM' },
];

const quickEmojis = ['😀', '👍', '🏠', '📍', '🙏'];

function MessageBubble({ item, showSeen }: { item: ChatMessage; showSeen: boolean }) {
  const mine = item.sender === 'me';
  const entering = mine ? FadeInRight.springify().damping(16) : FadeInLeft.springify().damping(16);

  return (
    <Animated.View
      entering={entering}
      className={`my-1 max-w-[82%] ${mine ? 'self-end' : 'self-start'}`}>
      <View
        className={`overflow-hidden rounded-3xl px-3.5 py-2.5 ${
          mine ? 'rounded-br-md bg-brand-600' : 'rounded-bl-md border border-slate-200 bg-white'
        }`}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} contentFit="cover" className="h-48 w-44 rounded-2xl" />
        ) : (
          <Text className={`text-[15px] leading-5 ${mine ? 'text-white' : 'text-slate-900'}`}>{item.text}</Text>
        )}
      </View>
      <View className={`mt-1 flex-row items-center gap-1.5 ${mine ? 'justify-end' : 'justify-start'}`}>
        <Text className="text-[11px] text-slate-500">{item.timestamp}</Text>
        {mine && showSeen ? (
          <Text className="text-[11px] font-semibold text-brand-500">{item.seen ? 'Seen' : 'Sent'}</Text>
        ) : null}
      </View>
    </Animated.View>
  );
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>(seedMessages);
  const [messageText, setMessageText] = useState('');
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const showTypingForMoment = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsOtherTyping(true);
    typingTimeoutRef.current = setTimeout(() => setIsOtherTyping(false), 1200);
  };

  const sendText = () => {
    const clean = messageText.trim();
    if (!clean) return;

    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'me',
      text: clean,
      timestamp: formatTime(),
      seen: false,
    };

    setMessages((prev) => [...prev.map((m) => ({ ...m, seen: m.sender === 'me' ? true : m.seen })), newMessage]);
    setMessageText('');

    setTimeout(() => {
      setMessages((prev) => prev.map((msg) => (msg.id === newMessage.id ? { ...msg, seen: true } : msg)));
    }, 1000);
  };

  const sendImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]?.uri) return;

    const newMessage: ChatMessage = {
      id: `img-${Date.now()}`,
      sender: 'me',
      imageUri: result.assets[0].uri,
      timestamp: formatTime(),
      seen: false,
    };

    setMessages((prev) => [...prev, newMessage]);
    setTimeout(() => {
      setMessages((prev) => prev.map((msg) => (msg.id === newMessage.id ? { ...msg, seen: true } : msg)));
    }, 1200);
  };

  const lastSeenMessageId = useMemo(() => {
    const mine = [...messages].reverse().find((msg) => msg.sender === 'me');
    return mine?.id;
  }, [messages]);

  const onTyping = (value: string) => {
    setMessageText(value);
    if (value.trim()) showTypingForMoment();
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        keyboardVerticalOffset={6}>
        <View className="overflow-hidden">
          <LinearGradient
            colors={[AppTheme.colors.primary, AppTheme.colors.primaryDark]}
            className="flex-row items-center justify-between px-4 py-3.5">
            <View>
              <Text className="text-lg font-extrabold text-white">Ananya Sharma</Text>
              <View className="mt-0.5 flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-full bg-emerald-300" />
                <Text className="text-xs font-semibold text-indigo-100">Online now</Text>
              </View>
            </View>
            <AnimatedPressable
              onPress={() => Linking.openURL('tel:+919876543210')}
              className="h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Ionicons name="call" size={20} color="#fff" />
            </AnimatedPressable>
          </LinearGradient>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <MessageBubble item={item} showSeen={item.id === lastSeenMessageId} />
          )}
          ListFooterComponent={
            isOtherTyping ? (
              <Animated.View entering={FadeInLeft.springify()} className="mt-2 self-start">
                <View className="rounded-3xl rounded-bl-md border border-slate-200 bg-white px-4 py-2">
                  <TypingIndicator />
                </View>
              </Animated.View>
            ) : null
          }
        />

        <View className="flex-row gap-2 border-t border-slate-200 bg-white px-3 py-2">
          {quickEmojis.map((emoji) => (
            <AnimatedPressable
              key={emoji}
              onPress={() => setMessageText((prev) => `${prev}${emoji}`)}
              className="h-9 w-9 items-center justify-center rounded-full bg-slate-50">
              <Text className="text-lg">{emoji}</Text>
            </AnimatedPressable>
          ))}
        </View>

        <View className="flex-row items-end gap-2 border-t border-slate-100 bg-white px-3 pb-3 pt-2">
          <AnimatedPressable
            onPress={sendImage}
            className="mb-0.5 h-11 w-11 items-center justify-center rounded-2xl bg-brand-50">
            <Ionicons name="image-outline" size={22} color={AppTheme.colors.primary} />
          </AnimatedPressable>
          <TextInput
            value={messageText}
            onChangeText={onTyping}
            className="max-h-28 min-h-11 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900"
            placeholder="Type a message..."
            placeholderTextColor={AppTheme.colors.textMuted}
            multiline
          />
          <AnimatedPressable onPress={sendText} className="mb-0.5 overflow-hidden rounded-2xl">
            <LinearGradient
              colors={[AppTheme.colors.primary, AppTheme.colors.primaryDark]}
              className="h-11 items-center justify-center px-4">
              <Ionicons name="send" size={18} color="#fff" />
            </LinearGradient>
          </AnimatedPressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function formatTime() {
  const now = new Date();
  const hours = now.getHours();
  const mins = now.getMinutes();
  const hour12 = hours % 12 || 12;
  const period = hours >= 12 ? 'PM' : 'AM';
  return `${hour12}:${mins.toString().padStart(2, '0')} ${period}`;
}
