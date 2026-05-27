import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';

type FormState = {
  name: string;
  bio: string;
  occupation: string;
  phone: string;
  email: string;
};

type FormErrors = Partial<Record<keyof FormState | 'photo' | 'preferences', string>>;

const preferenceOptions = [
  'Looking for flatmates',
  'Looking for flats',
  'Non-smoker preferred',
  'Pet friendly',
  'Working professionals',
  'Students welcome',
];

export default function EditProfileScreen() {
  const [form, setForm] = useState<FormState>({
    name: 'Ananya Sharma',
    bio: 'Looking for friendly, clean, and respectful flatmates.',
    occupation: 'Product Designer',
    phone: '+919876543210',
    email: 'ananya@email.com',
  });
  const [photoUri, setPhotoUri] = useState('https://i.pravatar.cc/240?img=47');
  const [preferences, setPreferences] = useState<string[]>(['Looking for flatmates', 'Working professionals']);
  const [errors, setErrors] = useState<FormErrors>({});

  const setField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const togglePreference = (item: string) => {
    setPreferences((prev) => {
      const next = prev.includes(item) ? prev.filter((pref) => pref !== item) : [...prev, item];
      if (next.length > 0) setErrors((old) => ({ ...old, preferences: undefined }));
      return next;
    });
  };

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow gallery access to update profile photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
      setErrors((prev) => ({ ...prev, photo: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    const cleanedPhone = form.phone.replace(/\D/g, '');

    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!form.bio.trim() || form.bio.trim().length < 10) nextErrors.bio = 'Bio should be at least 10 characters.';
    if (!form.occupation.trim()) nextErrors.occupation = 'Occupation is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email.';
    }
    if (!cleanedPhone || cleanedPhone.length < 10) nextErrors.phone = 'Enter a valid phone number.';
    if (!photoUri) nextErrors.photo = 'Profile photo is required.';
    if (preferences.length === 0) nextErrors.preferences = 'Select at least one preference.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveChanges = () => {
    if (!validate()) return;
    Alert.alert('Profile updated', 'Your changes have been saved.');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Edit Profile</Text>
          <Text style={styles.subtitle}>Keep your FlatMates profile fresh and trusted.</Text>

          <View style={styles.card}>
            <View style={styles.photoRow}>
              <Image source={{ uri: photoUri }} contentFit="cover" style={styles.avatar} />
              <Pressable style={styles.photoButton} onPress={pickPhoto}>
                <Text style={styles.photoButtonText}>Change Photo</Text>
              </Pressable>
            </View>
            {errors.photo ? <Text style={styles.error}>{errors.photo}</Text> : null}

            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(value) => setField('name', value)}
              placeholder="Your name"
              placeholderTextColor="#94A3B8"
            />
            {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={form.bio}
              onChangeText={(value) => setField('bio', value)}
              multiline
              textAlignVertical="top"
              placeholder="Tell others about yourself"
              placeholderTextColor="#94A3B8"
            />
            {errors.bio ? <Text style={styles.error}>{errors.bio}</Text> : null}

            <Text style={styles.label}>Occupation</Text>
            <TextInput
              style={styles.input}
              value={form.occupation}
              onChangeText={(value) => setField('occupation', value)}
              placeholder="Occupation"
              placeholderTextColor="#94A3B8"
            />
            {errors.occupation ? <Text style={styles.error}>{errors.occupation}</Text> : null}

            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={form.phone}
              onChangeText={(value) => setField('phone', value)}
              keyboardType="phone-pad"
              placeholder="+91..."
              placeholderTextColor="#94A3B8"
            />
            {errors.phone ? <Text style={styles.error}>{errors.phone}</Text> : null}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={form.email}
              onChangeText={(value) => setField('email', value)}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="name@email.com"
              placeholderTextColor="#94A3B8"
            />
            {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}

            <Text style={styles.label}>Preferences</Text>
            <View style={styles.prefWrap}>
              {preferenceOptions.map((item) => {
                const selected = preferences.includes(item);
                return (
                  <Pressable
                    key={item}
                    style={[styles.prefChip, selected && styles.prefChipActive]}
                    onPress={() => togglePreference(item)}>
                    <Text style={[styles.prefText, selected && styles.prefTextActive]}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.preferences ? <Text style={styles.error}>{errors.preferences}</Text> : null}

            <Pressable style={styles.saveButton} onPress={saveChanges}>
              <Text style={styles.saveText}>Save Changes</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F7FB' },
  flex: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30 },
  title: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  subtitle: { marginTop: 6, color: '#64748B', marginBottom: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  photoButton: {
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  photoButtonText: { color: '#3730A3', fontWeight: '700', fontSize: 13 },
  label: { marginTop: 12, marginBottom: 6, color: '#334155', fontWeight: '700', fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: '#D8E0EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#FAFCFF',
    color: '#0F172A',
  },
  bioInput: { minHeight: 88 },
  prefWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  prefChip: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  prefChipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  prefText: { color: '#334155', fontSize: 12, fontWeight: '600' },
  prefTextActive: { color: '#FFFFFF' },
  saveButton: {
    marginTop: 18,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  error: { marginTop: 6, color: '#DC2626', fontSize: 12 },
});
