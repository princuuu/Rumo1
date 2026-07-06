// 1. CRITICAL: Force initialization of polyfills and the client layer immediately
import '@/lib/supabase';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import 'react-native-reanimated';

// --- Firebase App Check ---
// Without this, phone auth (and any other Firebase Auth flow) will throw
// "Firebase App Check token is invalid" once App Check enforcement is on
// for Authentication in the Firebase Console.
import { getApp } from '@react-native-firebase/app';
import {
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from '@react-native-firebase/app-check';

// Correct path to the root folder global.css
import '../global.css';

import { NavigationTheme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createSessionFromUrl } from '@/lib/authSession';
import { routeAfterAuth } from '@/lib/postAuthRouting';

// --- Initialize App Check once, at module load, before any Auth calls happen ---
// In dev builds this uses the "debug" provider, which requires you to copy a
// debug token (printed in your Metro/logcat logs on first run) into:
// Firebase Console -> App Check -> your Android app -> Manage debug tokens.
// In production builds it switches automatically to Play Integrity, which
// needs no manual token and verifies real, unmodified installs of your app.
function initFirebaseAppCheck() {
  try {
    const provider = new ReactNativeFirebaseAppCheckProvider();

    provider.configure({
      android: {
        provider: __DEV__ ? 'debug' : 'playIntegrity',
        // Leave debugToken undefined on first run - Firebase will log one
        // to the console that you then register in the Firebase Console.
      },
      // No iOS app registered yet based on current config, but this is
      // harmless to include for when you do add one.
      apple: {
        provider: __DEV__ ? 'debug' : 'appAttestWithDeviceCheckFallback',
      },
    });

    initializeAppCheck(getApp(), {
      provider,
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    // Don't let App Check init failure crash the whole app on boot -
    // Auth calls will simply fail with a clear "App Check token invalid"
    // error later, which is easier to debug than a boot-time crash.
    console.warn('App Check initialization failed:', error);
  }
}

initFirebaseAppCheck();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    async function handleUrl(url: string | null) {
      if (!url) return;
      
      const isAuthCallback = 
        url.includes('login-callback') || 
        url.includes('access_token') || 
        url.includes('code=');

      if (!isAuthCallback) return;

      try {
        await createSessionFromUrl(url);
        await routeAfterAuth();
      } catch (error) {
        console.warn('OAuth URL resolution process failed:', error);
      }
    }

    Linking.getInitialURL().then(handleUrl);

    const subscription = Linking.addEventListener('url', ({ url }) => handleUrl(url));

    return () => subscription.remove();
  }, []);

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
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ animation: 'fade' }} />
        <Stack.Screen name="complete-profile" options={{ animation: 'fade' }} />
        <Stack.Screen name="login-callback" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
        <Stack.Screen name="signup" options={{ animation: 'fade' }} />
        
        <Stack.Screen name="phone-otp" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="search-results" />
        <Stack.Screen name="flat-details" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="create-listing" />
        <Stack.Screen name="post-roommate" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="post-property" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="location-picker" options={{ animation: 'slide_from_bottom' }} />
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
