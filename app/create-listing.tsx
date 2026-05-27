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
  title: string;
  description: string;
  rent: string;
  deposit: string;
  flatType: string;
  city: string;
  area: string;
  genderPreference: string;
  availableFrom: string;
};

type FormErrors = Partial<Record<keyof FormState | 'images' | 'amenities', string>>;

const flatTypeOptions = ['Studio', '1 BHK', '2 BHK', '3 BHK', 'PG'];
const genderOptions = ['Any', 'Male', 'Female'];
const amenityOptions = ['WiFi', 'Parking', 'Gym', 'Laundry', 'Lift', 'Power Backup', 'AC', 'Security'];

export default function CreateListingScreen() {
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    rent: '',
    deposit: '',
    flatType: '',
    city: '',
    area: '',
    genderPreference: '',
    availableFrom: '',
  });
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});

  const setField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) => {
      const next = prev.includes(amenity) ? prev.filter((item) => item !== amenity) : [...prev, amenity];
      if (next.length > 0) {
        setErrors((old) => ({ ...old, amenities: undefined }));
      }
      return next;
    });
  };

  const pickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow gallery permission to upload flat images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 8,
      quality: 0.85,
    });

    if (!result.canceled) {
      const pickedUris = result.assets.map((asset) => asset.uri).filter(Boolean);
      setImages((prev) => Array.from(new Set([...prev, ...pickedUris])).slice(0, 8));
      setErrors((prev) => ({ ...prev, images: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    const rentValue = Number(form.rent);
    const depositValue = Number(form.deposit);

    if (!form.title.trim()) nextErrors.title = 'Title is required.';
    if (!form.description.trim() || form.description.trim().length < 20) {
      nextErrors.description = 'Description should be at least 20 characters.';
    }
    if (!form.rent.trim() || Number.isNaN(rentValue) || rentValue <= 0) {
      nextErrors.rent = 'Enter a valid monthly rent.';
    }
    if (!form.deposit.trim() || Number.isNaN(depositValue) || depositValue < 0) {
      nextErrors.deposit = 'Enter a valid deposit.';
    }
    if (!form.flatType) nextErrors.flatType = 'Select flat type.';
    if (!form.city.trim()) nextErrors.city = 'City is required.';
    if (!form.area.trim()) nextErrors.area = 'Area is required.';
    if (!form.genderPreference) nextErrors.genderPreference = 'Select gender preference.';
    if (!form.availableFrom.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(form.availableFrom.trim())) {
      nextErrors.availableFrom = 'Use format YYYY-MM-DD.';
    }
    if (amenities.length === 0) nextErrors.amenities = 'Select at least one amenity.';
    if (images.length === 0) nextErrors.images = 'Upload at least one image.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    Alert.alert('Listing submitted', 'Your flat listing has been created successfully.');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>Create Listing</Text>
          <Text style={styles.subheading}>Post your flat with rich details to get quality responses faster.</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Spacious 2 BHK in Koramangala"
              placeholderTextColor="#94A3B8"
              value={form.title}
              onChangeText={(value) => setField('title', value)}
            />
            {errors.title ? <Text style={styles.error}>{errors.title}</Text> : null}

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe the flat, nearby places, and house rules..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
              value={form.description}
              onChangeText={(value) => setField('description', value)}
            />
            {errors.description ? <Text style={styles.error}>{errors.description}</Text> : null}

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>Rent (INR)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="22000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={form.rent}
                  onChangeText={(value) => setField('rent', value)}
                />
                {errors.rent ? <Text style={styles.error}>{errors.rent}</Text> : null}
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Deposit (INR)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={form.deposit}
                  onChangeText={(value) => setField('deposit', value)}
                />
                {errors.deposit ? <Text style={styles.error}>{errors.deposit}</Text> : null}
              </View>
            </View>

            <Text style={styles.label}>Flat Type</Text>
            <View style={styles.chipWrap}>
              {flatTypeOptions.map((option) => (
                <Pressable
                  key={option}
                  style={[styles.chip, form.flatType === option && styles.chipActive]}
                  onPress={() => setField('flatType', option)}>
                  <Text style={[styles.chipText, form.flatType === option && styles.chipTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </View>
            {errors.flatType ? <Text style={styles.error}>{errors.flatType}</Text> : null}

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Bangalore"
                  placeholderTextColor="#94A3B8"
                  value={form.city}
                  onChangeText={(value) => setField('city', value)}
                />
                {errors.city ? <Text style={styles.error}>{errors.city}</Text> : null}
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Area</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Koramangala"
                  placeholderTextColor="#94A3B8"
                  value={form.area}
                  onChangeText={(value) => setField('area', value)}
                />
                {errors.area ? <Text style={styles.error}>{errors.area}</Text> : null}
              </View>
            </View>

            <Text style={styles.label}>Gender Preference</Text>
            <View style={styles.chipWrap}>
              {genderOptions.map((option) => (
                <Pressable
                  key={option}
                  style={[styles.chip, form.genderPreference === option && styles.chipActive]}
                  onPress={() => setField('genderPreference', option)}>
                  <Text style={[styles.chipText, form.genderPreference === option && styles.chipTextActive]}>
                    {option}
                  </Text>
                </Pressable>
              ))}
            </View>
            {errors.genderPreference ? <Text style={styles.error}>{errors.genderPreference}</Text> : null}

            <Text style={styles.label}>Amenities</Text>
            <View style={styles.checkboxWrap}>
              {amenityOptions.map((amenity) => {
                const selected = amenities.includes(amenity);
                return (
                  <Pressable key={amenity} style={styles.checkboxRow} onPress={() => toggleAmenity(amenity)}>
                    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                      <Text style={styles.checkboxMark}>{selected ? '✓' : ''}</Text>
                    </View>
                    <Text style={styles.checkboxText}>{amenity}</Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.amenities ? <Text style={styles.error}>{errors.amenities}</Text> : null}

            <Text style={styles.label}>Available From</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              value={form.availableFrom}
              onChangeText={(value) => setField('availableFrom', value)}
            />
            {errors.availableFrom ? <Text style={styles.error}>{errors.availableFrom}</Text> : null}

            <Text style={styles.label}>Upload Images</Text>
            <Pressable style={styles.uploadButton} onPress={pickImages}>
              <Text style={styles.uploadText}>Select up to 8 photos</Text>
            </Pressable>
            {errors.images ? <Text style={styles.error}>{errors.images}</Text> : null}

            {images.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.previewRow}>
                {images.map((uri) => (
                  <Image key={uri} source={{ uri }} contentFit="cover" style={styles.previewImage} />
                ))}
              </ScrollView>
            ) : null}

            <Pressable style={styles.submitButton} onPress={submit}>
              <Text style={styles.submitText}>Submit Listing</Text>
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
  container: { paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 36 },
  heading: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  subheading: { marginTop: 8, color: '#64748B', lineHeight: 21, marginBottom: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: { marginTop: 10, marginBottom: 6, color: '#334155', fontWeight: '700', fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: '#D8E0EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    backgroundColor: '#FAFCFF',
    color: '#0F172A',
  },
  textArea: { minHeight: 90 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  chipActive: { borderColor: '#0F172A', backgroundColor: '#0F172A' },
  chipText: { color: '#334155', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  checkboxWrap: { gap: 8, marginTop: 2 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: '#FFFFFF',
  },
  checkboxSelected: { backgroundColor: '#111827', borderColor: '#111827' },
  checkboxMark: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  checkboxText: { color: '#334155', fontSize: 14, fontWeight: '500' },
  uploadButton: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadText: { color: '#334155', fontWeight: '600' },
  previewRow: { gap: 10, marginTop: 12 },
  previewImage: { width: 96, height: 96, borderRadius: 12 },
  submitButton: {
    marginTop: 18,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  error: { color: '#DC2626', marginTop: 6, fontSize: 12 },
});
