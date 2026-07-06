import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { MainTabBar } from '@/components/tab-bar/main-tab-bar';

export default function TabsLayout() {
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    let messageSubscription: any;

    async function initializeNotificationEngine() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { count, error } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', session.user.id)
        .eq('is_read', false);

      if (!error && count !== null) setUnreadCount(count);

      messageSubscription = supabase
        .channel('realtime-unreads')
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${session.user.id}`,
        }, () => setUnreadCount((prev) => prev + 1))
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `receiver_id=eq.${session.user.id}`,
        }, (payload) => {
          if (payload.old && !payload.old.is_read && payload.new && payload.new.is_read) {
            setUnreadCount((prev) => Math.max(0, prev - 1));
          }
        })
        .subscribe();
    }

    initializeNotificationEngine();
    return () => { if (messageSubscription) supabase.removeChannel(messageSubscription); };
  }, []);

  return (
    <Tabs
      tabBar={(props) => <MainTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {/* ⚠️ CRITICAL ORDER: React Navigation tracks these sequentially */}
      <Tabs.Screen name="roommates" options={{ title: 'Roommates' }} />
      <Tabs.Screen name="properties" options={{ title: 'Properties' }} />
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Chats',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}