import { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';

type NotificationItem = {
  id: string;
  type: 'message' | 'listing' | 'saved' | 'verification';
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

const notificationsSeed: NotificationItem[] = [
  {
    id: 'n1',
    type: 'message',
    title: 'New message from Ananya Sharma',
    body: 'Is the flat still available this week?',
    time: '2 min ago',
    unread: true,
  },
  {
    id: 'n2',
    type: 'listing',
    title: 'Listing update approved',
    body: 'Your 2 BHK listing is now live in search results.',
    time: '20 min ago',
    unread: true,
  },
  {
    id: 'n3',
    type: 'saved',
    title: 'Saved flat price dropped',
    body: 'Modern 1 BHK in Indiranagar dropped by INR 1,500.',
    time: '1 hr ago',
    unread: false,
  },
  {
    id: 'n4',
    type: 'verification',
    title: 'Profile verification completed',
    body: 'Your profile is now verified with a trust badge.',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 'n5',
    type: 'saved',
    title: 'New match in your saved area',
    body: 'A new furnished studio is available in HSR Layout.',
    time: 'Yesterday',
    unread: true,
  },
];

const tabs = ['All', 'Unread'] as const;
type TabKey = (typeof tabs)[number];

const typeMeta: Record<NotificationItem['type'], { icon: string; tint: string }> = {
  message: { icon: '💬', tint: '#DBEAFE' },
  listing: { icon: '🏠', tint: '#E0E7FF' },
  saved: { icon: '🔔', tint: '#DCFCE7' },
  verification: { icon: '✅', tint: '#FCE7F3' },
};

export default function NotificationsScreen() {
  const [activeTab, setActiveTab] = useState<TabKey>('All');
  const [items, setItems] = useState<NotificationItem[]>(notificationsSeed);

  const visibleItems = useMemo(() => {
    if (activeTab === 'Unread') return items.filter((item) => item.unread);
    return items;
  }, [activeTab, items]);

  const markAllAsRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <FadeIn index={0}>
        <View className="flex-row items-center justify-between px-5 pb-2 pt-2">
          <Text className="text-3xl font-extrabold text-slate-900">Notifications</Text>
          <AnimatedPressable onPress={markAllAsRead}>
            <Text className="text-sm font-bold text-brand-600">Mark all read</Text>
          </AnimatedPressable>
        </View>
      </FadeIn>

      <FadeIn index={1}>
        <View className="mb-2 flex-row gap-2 px-5">
          {tabs.map((tab) => {
            const active = tab === activeTab;
            return (
              <AnimatedPressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-2 ${active ? 'bg-brand-600' : 'border border-slate-200 bg-white'}`}>
                <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-slate-600'}`}>{tab}</Text>
              </AnimatedPressable>
            );
          })}
        </View>
      </FadeIn>

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
        ItemSeparatorComponent={() => <View className="h-2.5" />}
        ListEmptyComponent={
          <View className="mt-20 items-center px-6">
            <Text className="text-4xl">🔕</Text>
            <Text className="mt-3 text-xl font-extrabold text-slate-900">You&apos;re all caught up</Text>
            <Text className="mt-2 text-center text-slate-500">No unread notifications right now.</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const meta = typeMeta[item.type];
          return (
            <FadeIn index={index + 2}>
              <AnimatedPressable
                className={`flex-row gap-3 rounded-3xl border p-4 ${
                  item.unread ? 'border-brand-200 bg-brand-50/50' : 'border-slate-100 bg-white'
                }`}>
                <View
                  className="h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: meta.tint }}>
                  <Text className="text-lg">{meta.icon}</Text>
                </View>
                <View className="flex-1">
                  <View className="flex-row justify-between gap-2">
                    <Text className="flex-1 text-sm font-bold text-slate-900">{item.title}</Text>
                    <Text className="text-[11px] font-semibold text-slate-400">{item.time}</Text>
                  </View>
                  <Text className="mt-1 text-sm leading-5 text-slate-600">{item.body}</Text>
                  {item.unread ? <View className="mt-2 h-2 w-2 rounded-full bg-brand-600" /> : null}
                </View>
              </AnimatedPressable>
            </FadeIn>
          );
        }}
      />
    </SafeAreaView>
  );
}
