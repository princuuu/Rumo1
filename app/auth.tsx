import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

// --- Firebase v22+ modular API ---
// The old namespaced call `auth().signInWithPhoneNumber(...)` is deprecated.
// Use getAuth() + the standalone signInWithPhoneNumber function instead.
import {
  getAuth,
  signInWithPhoneNumber,
  type FirebaseAuthTypes,
} from '@react-native-firebase/auth';

import {
  View,
  Text,
  Pressable,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';

import { Ionicons } from '@expo/vector-icons';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';
import { createSessionFromUrl } from '@/lib/authSession';
import { routeAfterAuth } from '@/lib/postAuthRouting';

if (Platform.OS === 'web') {
  WebBrowser.maybeCompleteAuthSession();
}

// Default country code used when the user doesn't type one themselves.
// Change this if most of your users are outside India.
const DEFAULT_COUNTRY_CODE = '+91';

/**
 * Normalizes user input into E.164 format (e.g. +919999999999).
 * Firebase phone auth REQUIRES E.164 — a bare 10-digit number will
 * either fail silently or throw a confusing provider/region error.
 */
function toE164(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) return null;

  // Strip spaces, dashes, parens - keep only leading + and digits
  const cleaned = trimmed.replace(/[^\d+]/g, '');

  if (cleaned.startsWith('+')) {
    // Already has a country code - just validate it's plausible
    return /^\+\d{8,15}$/.test(cleaned) ? cleaned : null;
  }

  // No country code provided - prepend the default
  const withCode = `${DEFAULT_COUNTRY_CODE}${cleaned}`;
  return /^\+\d{8,15}$/.test(withCode) ? withCode : null;
}

export default function AuthScreen() {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Holds the Firebase confirmation object returned after sending the OTP.
  // Needed later to actually verify the code the user enters.
  const [confirmation, setConfirmation] =
    useState<FirebaseAuthTypes.ConfirmationResult | null>(null);

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await routeAfterAuth();
      }
    } catch (e) {
      console.log('Session check error', e);
    }
  }

  async function signInWithGoogle() {
    try {
      setLoading(true);

      // Dynamic mapping for Expo Go vs Dev Builds
      const redirectTo = 'rumo://login-callback';
      console.log("ACTUAL REDIRECT URL:", redirectTo);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;
      if (!data?.url) throw new Error('No OAuth URL returned from Supabase');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

      if (result.type === 'success' && result.url) {
        console.log("RECEIVED CALLBACK URL:", result.url);

        // Pass to utility to create session
        await createSessionFromUrl(result.url);

        // Wrap routing in a separate try/catch to prevent screen layout crashes from killing the app
        try {
          await routeAfterAuth();
        } catch (routeError) {
          console.error("CRASH PREVENTED: Error inside routeAfterAuth:", routeError);
          Alert.alert("Navigation Error", "Logged in successfully, but couldn't load the next screen layout.");
        }
      }
    } catch (e: any) {
      console.error('GOOGLE LOGIN ERROR:', e);
      Alert.alert('Google Login Failed', e.message ?? 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  // --- FIREBASE PHONE AUTH ---
  // NOTE: This signs the user into FIREBASE only. The rest of this app
  // (checkSession above, tab layout, routeAfterAuth) currently checks
  // supabase.auth.getSession(), which will NOT know about this Firebase user.
  // Until a bridge (e.g. a Supabase Edge Function that verifies the Firebase
  // ID token and mints/links a Supabase session) is added, routeAfterAuth()
  // below may not treat the user as logged in even though Firebase succeeded.
  async function signInWithPhone() {
    const formattedPhone = toE164(phone);

    if (!formattedPhone) {
      Alert.alert(
        'Invalid phone number',
        'Please enter a valid phone number, e.g. +91 9999999999.'
      );
      return;
    }

    try {
      setLoading(true);
      const authInstance = getAuth();
      const result = await signInWithPhoneNumber(authInstance, formattedPhone);
      setConfirmation(result);
      setOtpSent(true);
    } catch (error: any) {
      console.error('FIREBASE PHONE SIGN-IN ERROR:', error);

      // Give a clearer message for the most common setup mistake
      if (error?.code === 'auth/operation-not-allowed') {
        Alert.alert(
          'Phone sign-in not enabled',
          'Phone authentication is not enabled for this project yet. Enable it (and check the SMS region policy) in the Firebase Console under Authentication > Sign-in method.'
        );
      } else {
        Alert.alert('Sign In Failed', error.message ?? 'Please try again');
      }
    } finally {
      setLoading(false);
    }
  }

  async function verifyPhoneOTP() {
    if (!otp.trim()) {
      Alert.alert('OTP required', 'Please enter the code you received.');
      return;
    }
    if (!confirmation) {
      Alert.alert('Verification Failed', 'No pending phone verification found. Please request a new code.');
      return;
    }

    try {
      setLoading(true);
      await confirmation.confirm(otp.trim());

      // See note above signInWithPhone(): this confirms the FIREBASE side
      // only. routeAfterAuth() below relies on Supabase session state, so
      // it may not route correctly until the Firebase<->Supabase bridge
      // is implemented.
      try {
        await routeAfterAuth();
      } catch (routeError) {
        console.error("CRASH PREVENTED: Error inside routeAfterAuth:", routeError);
        Alert.alert("Navigation Error", "Verified successfully, but couldn't load the next screen layout.");
      }
    } catch (error: any) {
      console.error('FIREBASE OTP VERIFY ERROR:', error);
      Alert.alert('Verification Failed', error.message ?? 'Invalid code, please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(700)} className="flex-1 px-6 pt-20">
          <View className="items-center">
            <Animated.View
              entering={ZoomIn.duration(600)}
              className="h-24 w-24 rounded-[28px] bg-brand-100 items-center justify-center shadow-sm"
            >
              <Ionicons name="home" size={40} color={AppTheme.colors.primary} />
            </Animated.View>

            <Text className="mt-6 text-4xl font-black text-slate-900 tracking-tight">
              Rumo
            </Text>

            <Text className="mt-3 text-center text-slate-500 text-base leading-6 px-6">
              Find roommates, rental homes and perfect properties around you.
            </Text>
          </View>

          <Animated.View
            entering={FadeInDown.delay(150).duration(700)}
            className="items-center mt-10"
          >
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop',
              }}
              className="h-60 w-full rounded-[32px]"
              resizeMode="cover"
            />
          </Animated.View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(250).duration(700)}
          className="bg-white px-6 pb-10 pt-8 rounded-t-[36px] border border-slate-100 shadow-lg"
        >
          <Text className="text-2xl font-extrabold text-slate-900">
            Get Started
          </Text>

          <Text className="text-slate-500 mt-2 mb-7 leading-6">
            Connect with trusted roommates and discover verified rental listings.
          </Text>

          {/* Google Sign-In */}
          <Pressable
            onPress={signInWithGoogle}
            disabled={loading}
            className="h-14 rounded-2xl bg-slate-900 items-center justify-center flex-row gap-2 active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="logo-google" size={18} color="white" />
                <Text className="text-white font-bold text-base">
                  Continue with Google
                </Text>
              </>
            )}
          </Pressable>

          {/* Divider */}
          <View className="flex-row items-center my-6">
            <View className="flex-1 h-px bg-slate-200" />
            <Text className="px-3 text-slate-400 text-xs font-semibold uppercase">
              or
            </Text>
            <View className="flex-1 h-px bg-slate-200" />
          </View>

          {/* Phone Auth */}
          <View>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 9999999999"
              placeholderTextColor="#94a3b8"
              keyboardType="phone-pad"
              editable={!otpSent}
              className={`h-14 rounded-2xl border px-4 text-base ${
                otpSent ? 'border-slate-100 bg-slate-50 text-slate-400' : 'border-slate-200 text-slate-900'
              }`}
            />

            {otpSent && (
              <Animated.View entering={FadeInDown.duration(300)}>
                <TextInput
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  maxLength={6}
                  className="mt-3 h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900"
                />

                <Pressable
                  onPress={() => {
                    setOtpSent(false);
                    setOtp('');
                    setConfirmation(null);
                  }}
                  className="mt-2 self-start"
                >
                  <Text className="text-brand-600 text-sm font-semibold">
                    Change phone number
                  </Text>
                </Pressable>
              </Animated.View>
            )}

            <Pressable
              disabled={loading}
              onPress={() => (otpSent ? verifyPhoneOTP() : signInWithPhone())}
              className="mt-4 h-14 rounded-2xl bg-brand-600 items-center justify-center active:opacity-80"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-base">
                  {otpSent ? 'Verify OTP' : 'Continue with Phone Number'}
                </Text>
              )}
            </Pressable>
          </View>

          <Text className="text-center text-slate-400 text-sm mt-7 leading-5">
            By continuing you agree to our Terms & Privacy Policy.
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
