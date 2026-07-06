import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'] as const;

export default function CompleteProfileScreen() {
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<typeof GENDER_OPTIONS[number] | ''>('');
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('');

  useEffect(() => {
    ensureLoggedIn();
  }, []);

  async function ensureLoggedIn() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.replace('/auth');
      return;
    }
    setChecking(false);
  }

  function validate() {
    if (!fullName.trim()) {
      Alert.alert('Name required', 'Please enter your full name.');
      return false;
    }
    if (!age.trim() || isNaN(Number(age)) || Number(age) < 18) {
      Alert.alert('Valid age required', 'Please enter a valid age (18+).');
      return false;
    }
    if (!gender) {
      Alert.alert('Select gender', 'Please select an option.');
      return false;
    }
    if (!city.trim()) {
      Alert.alert('City required', 'Please enter the city you are based in.');
      return false;
    }
    return true;
  }

  async function saveProfile() {
    if (!validate()) return;

    try {
      setLoading(true);

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw userError ?? new Error('No active session.');

      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: fullName.trim(),
        age: Number(age),
        gender,
        city: city.trim(),
        occupation: occupation.trim() || null,
        onboarding_complete: true,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      router.replace('/(tabs)/roommates');
    } catch (error: any) {
      Alert.alert('Could not save profile', error.message);
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(600)} className="px-6 pt-16">
          <View className="h-16 w-16 rounded-2xl bg-brand-100 items-center justify-center">
            <Ionicons name="person" size={28} color={AppTheme.colors.primary} />
          </View>

          <Text className="mt-6 text-3xl font-black text-slate-900">
            Tell us about you
          </Text>
          <Text className="mt-2 text-slate-500 text-base leading-6">
            Just a few details to set up your profile and find the right matches.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(150).duration(600)}
          className="px-6 mt-8 gap-4"
        >
          <Field label="Full Name">
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Aditi Sharma"
              placeholderTextColor="#94a3b8"
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900"
            />
          </Field>

          <Field label="Age">
            <TextInput
              value={age}
              onChangeText={setAge}
              placeholder="e.g. 24"
              placeholderTextColor="#94a3b8"
              keyboardType="number-pad"
              maxLength={2}
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900"
            />
          </Field>

          <Field label="Gender">
            <View className="flex-row gap-3">
              {GENDER_OPTIONS.map((option) => {
                const selected = gender === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setGender(option)}
                    className={`flex-1 h-12 rounded-xl items-center justify-center border ${
                      selected
                        ? 'bg-brand-600 border-brand-600'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <Text
                      className={`font-semibold text-sm ${
                        selected ? 'text-white' : 'text-slate-600'
                      }`}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>

          <Field label="City">
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Pune"
              placeholderTextColor="#94a3b8"
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900"
            />
          </Field>

          <Field label="Occupation (optional)">
            <TextInput
              value={occupation}
              onChangeText={setOccupation}
              placeholder="e.g. Software Engineer"
              placeholderTextColor="#94a3b8"
              className="h-14 rounded-2xl border border-slate-200 px-4 text-base text-slate-900"
            />
          </Field>

          <Pressable
            onPress={saveProfile}
            disabled={loading}
            className="mt-2 h-14 rounded-2xl bg-slate-900 items-center justify-center active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-base">
                Save & Continue
              </Text>
            )}
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text className="text-slate-700 font-semibold text-sm mb-2">{label}</Text>
      {children}
    </View>
  );
}
