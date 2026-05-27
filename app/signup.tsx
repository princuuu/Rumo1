import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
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

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  gender: string;
  occupation: string;
};

type FormErrors = Partial<Record<keyof FormState | 'photo', string>>;

const genderOptions = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

export default function SignUpScreen() {
  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '',
    occupation: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const isReadyToSubmit = useMemo(() => {
    return (
      form.fullName &&
      form.email &&
      form.phone &&
      form.password &&
      form.confirmPassword &&
      form.gender &&
      form.occupation &&
      imageUri
    );
  }, [form, imageUri]);

  const setField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const pickProfilePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow photo access to upload a profile image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
      setErrors((prev) => ({ ...prev, photo: undefined }));
    }
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    const cleanedPhone = form.phone.replace(/\D/g, '');
    if (!cleanedPhone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (cleanedPhone.length < 10) {
      nextErrors.phone = 'Enter a valid phone number.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!form.gender) nextErrors.gender = 'Please select your gender.';
    if (!form.occupation.trim()) nextErrors.occupation = 'Occupation is required.';
    if (!imageUri) nextErrors.photo = 'Please upload a profile photo.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateAccount = () => {
    if (!validate()) return;
    Alert.alert('Account created', 'Your FlatMates profile is ready.');
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.brand}>FlatMates</Text>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join the trusted community for flats and flatmates.</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Profile Photo</Text>
            <Pressable style={styles.photoRow} onPress={pickProfilePhoto}>
              <View style={styles.photoPreview}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.photoImage} />
                ) : (
                  <Text style={styles.photoPlaceholder}>+</Text>
                )}
              </View>
              <View style={styles.photoCopy}>
                <Text style={styles.photoTitle}>
                  {imageUri ? 'Change profile photo' : 'Upload profile photo'}
                </Text>
                <Text style={styles.photoCaption}>PNG or JPG, square image recommended</Text>
              </View>
            </Pressable>
            {errors.photo ? <Text style={styles.errorText}>{errors.photo}</Text> : null}

            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#94A3B8"
              value={form.fullName}
              onChangeText={(value) => setField('fullName', value)}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(value) => setField('email', value)}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

            <Text style={styles.label}>Phone number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={(value) => setField('phone', value)}
            />
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Create a password"
              placeholderTextColor="#94A3B8"
              secureTextEntry
              value={form.password}
              onChangeText={(value) => setField('password', value)}
            />
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

            <Text style={styles.label}>Confirm password</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm your password"
              placeholderTextColor="#94A3B8"
              secureTextEntry
              value={form.confirmPassword}
              onChangeText={(value) => setField('confirmPassword', value)}
            />
            {errors.confirmPassword ? (
              <Text style={styles.errorText}>{errors.confirmPassword}</Text>
            ) : null}

            <Text style={styles.label}>Gender</Text>
            <Pressable style={styles.input} onPress={() => setShowGenderDropdown((prev) => !prev)}>
              <Text style={form.gender ? styles.inputText : styles.placeholderText}>
                {form.gender || 'Select gender'}
              </Text>
            </Pressable>
            {showGenderDropdown ? (
              <View style={styles.dropdown}>
                {genderOptions.map((option) => (
                  <Pressable
                    key={option}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setField('gender', option);
                      setShowGenderDropdown(false);
                    }}>
                    <Text style={styles.dropdownText}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {errors.gender ? <Text style={styles.errorText}>{errors.gender}</Text> : null}

            <Text style={styles.label}>Occupation</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Software Engineer"
              placeholderTextColor="#94A3B8"
              value={form.occupation}
              onChangeText={(value) => setField('occupation', value)}
            />
            {errors.occupation ? <Text style={styles.errorText}>{errors.occupation}</Text> : null}

            <Pressable
              style={[styles.primaryButton, !isReadyToSubmit && styles.primaryButtonDisabled]}
              onPress={handleCreateAccount}>
              <Text style={styles.primaryButtonText}>Create Account</Text>
            </Pressable>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable onPress={() => router.replace('/login')}>
              <Text style={styles.footerLink}> Log in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EEF4FF',
  },
  flex: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 28,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4F46E5',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
  label: {
    marginTop: 8,
    marginBottom: 8,
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D6DEEC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    backgroundColor: '#F8FAFF',
  },
  inputText: {
    color: '#0F172A',
    fontSize: 15,
  },
  placeholderText: {
    color: '#94A3B8',
    fontSize: 15,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#D6DEEC',
    borderRadius: 14,
    marginTop: 8,
    marginBottom: 4,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  dropdownOption: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F7',
  },
  dropdownText: {
    color: '#0F172A',
    fontSize: 14,
  },
  photoRow: {
    borderWidth: 1,
    borderColor: '#D6DEEC',
    borderRadius: 14,
    backgroundColor: '#F8FAFF',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  photoPreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    fontSize: 26,
    lineHeight: 28,
    color: '#64748B',
  },
  photoCopy: {
    flex: 1,
  },
  photoTitle: {
    color: '#0F172A',
    fontWeight: '600',
    fontSize: 14,
  },
  photoCaption: {
    marginTop: 3,
    color: '#64748B',
    fontSize: 12,
  },
  errorText: {
    marginTop: 6,
    color: '#DC2626',
    fontSize: 12,
    marginBottom: 4,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.92,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  footerRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    color: '#475569',
    fontSize: 14,
  },
  footerLink: {
    color: '#4F46E5',
    fontWeight: '700',
    fontSize: 14,
  },
});
