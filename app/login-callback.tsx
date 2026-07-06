import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';

import { AppTheme } from '@/constants/theme';
import { createSessionFromUrl } from '@/lib/authSession';
import { routeAfterAuth } from '@/lib/postAuthRouting';

export default function LoginCallback() {
  useEffect(() => {
    let mounted = true;

    async function handleCallback() {
      try {
        const url = await Linking.getInitialURL();

        if (!url) {
          throw new Error('No callback URL available');
        }

        await createSessionFromUrl(url);

        if (mounted) {
          await routeAfterAuth();
        }
      } catch (error) {
        console.log('CALLBACK ERROR:', error);

        if (mounted) {
          router.replace('/auth');
        }
      }
    }

    handleCallback();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View
      className="flex-1 items-center justify-center bg-white"
    >
      <ActivityIndicator
        size="large"
        color={AppTheme.colors.primary}
      />
    </View>
  );
}
