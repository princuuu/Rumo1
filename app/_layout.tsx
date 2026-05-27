import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import '../global.css';

import { NavigationTheme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const navTheme =
    colorScheme === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            ...NavigationTheme.dark.colors,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            ...NavigationTheme.light.colors,
          },
        };

  return (
    <ThemeProvider value={navTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: {
            backgroundColor: navTheme.colors.background,
          },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="login"
          options={{ animation: 'fade' }}
        />

        <Stack.Screen
          name="signup"
          options={{ animation: 'fade' }}
        />

        <Stack.Screen name="phone-otp" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="search-results" />

        <Stack.Screen
          name="flat-details"
          options={{ animation: 'slide_from_bottom' }}
        />

        <Stack.Screen name="create-listing" />

        <Stack.Screen
          name="post-roommate"
          options={{ animation: 'slide_from_bottom' }}
        />

        <Stack.Screen
          name="post-property"
          options={{ animation: 'slide_from_bottom' }}
        />

        <Stack.Screen
          name="location-picker"
          options={{ animation: 'slide_from_bottom' }}
        />

        <Stack.Screen name="chat-list" />
        <Stack.Screen name="chat" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="saved-listings" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="report" />
        <Stack.Screen name="identity-verification" />
        <Stack.Screen name="admin-dashboard" />

        <Stack.Screen
          name="modal"
          options={{
            presentation: 'modal',
            title: 'Modal',
          }}
        />
      </Stack>

      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}