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

type FormErrors = {
  reason?: string;
  comments?: string;
  proof?: string;
};

const reasons = [
  'Fake listing',
  'Spam or scam',
  'Abusive behavior',
  'Wrong information',
  'Inappropriate content',
  'Other',
];

export default function ReportScreen() {
  const [selectedReason, setSelectedReason] = useState('');
  const [comments, setComments] = useState('');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const pickProofScreenshot = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow gallery access to upload proof screenshot.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setProofImage(result.assets[0].uri);
      setErrors((prev) => ({ ...prev, proof: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!selectedReason) nextErrors.reason = 'Please select a reason.';
    if (comments.trim().length < 8) nextErrors.comments = 'Please provide a few more details.';
    if (!proofImage) nextErrors.proof = 'Upload a screenshot as proof.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitReport = () => {
    if (!validate()) return;
    Alert.alert('Report submitted', 'Thanks for helping keep FlatMates safe.');
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Report User / Listing</Text>
          <Text style={styles.subtitle}>
            Share what happened. Our team reviews each report and takes appropriate action.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Select reason</Text>
            <View style={styles.reasonWrap}>
              {reasons.map((reason) => {
                const selected = selectedReason === reason;
                return (
                  <Pressable
                    key={reason}
                    style={[styles.reasonChip, selected && styles.reasonChipActive]}
                    onPress={() => {
                      setSelectedReason(reason);
                      setErrors((prev) => ({ ...prev, reason: undefined }));
                    }}>
                    <Text style={[styles.reasonText, selected && styles.reasonTextActive]}>{reason}</Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.reason ? <Text style={styles.error}>{errors.reason}</Text> : null}

            <Text style={styles.label}>Upload proof screenshot</Text>
            <Pressable style={styles.uploadButton} onPress={pickProofScreenshot}>
              <Text style={styles.uploadText}>{proofImage ? 'Change screenshot' : 'Choose screenshot'}</Text>
            </Pressable>
            {proofImage ? (
              <Image source={{ uri: proofImage }} contentFit="cover" style={styles.previewImage} />
            ) : (
              <View style={styles.placeholderPreview}>
                <Text style={styles.placeholderEmoji}>🖼️</Text>
              </View>
            )}
            {errors.proof ? <Text style={styles.error}>{errors.proof}</Text> : null}

            <Text style={styles.label}>Additional comments</Text>
            <TextInput
              style={styles.commentInput}
              value={comments}
              onChangeText={(value) => {
                setComments(value);
                setErrors((prev) => ({ ...prev, comments: undefined }));
              }}
              multiline
              textAlignVertical="top"
              placeholder="Explain the issue briefly..."
              placeholderTextColor="#94A3B8"
            />
            {errors.comments ? <Text style={styles.error}>{errors.comments}</Text> : null}

            <Pressable style={styles.submitButton} onPress={submitReport}>
              <Text style={styles.submitText}>Submit Report</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  flex: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30 },
  title: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  subtitle: { marginTop: 8, color: '#64748B', lineHeight: 20, marginBottom: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  label: { marginTop: 10, marginBottom: 6, color: '#334155', fontSize: 13, fontWeight: '700' },
  reasonWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonChip: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  reasonChipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  reasonText: { color: '#334155', fontWeight: '600', fontSize: 12 },
  reasonTextActive: { color: '#FFFFFF' },
  uploadButton: {
    marginTop: 2,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  previewImage: { marginTop: 10, width: '100%', height: 180, borderRadius: 12 },
  placeholderPreview: {
    marginTop: 10,
    width: '100%',
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: { fontSize: 34 },
  commentInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: '#D8E0EC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FAFCFF',
    color: '#0F172A',
  },
  submitButton: {
    marginTop: 18,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  error: { marginTop: 6, color: '#DC2626', fontSize: 12 },
});
