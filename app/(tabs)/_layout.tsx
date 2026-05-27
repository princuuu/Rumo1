import { Tabs } from 'expo-router';
import { MainTabBar } from '@/components/tab-bar/main-tab-bar';

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="roommates"
      tabBar={(props) => <MainTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="roommates"
        options={{ title: 'Roommates' }}
      />

      <Tabs.Screen
        name="properties"
        options={{ title: 'Properties' }}
      />

      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile' }}
      />

      <Tabs.Screen
        name="explore"
        options={{ href: null }}
      />

      <Tabs.Screen
        name="index"
        options={{ href: null }}
      />
    </Tabs>
  );
}