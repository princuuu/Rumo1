import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

type VerificationState = 'not_started' | 'in_review' | 'verified';

export default function IdentityVerificationScreen() {
  const [idProofUri, setIdProofUri] = useState<string | null>(null);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [status, setStatus] = useState<VerificationState>('not_started');

  const progress = useMemo(() => {
    if (status === 'verified') return 100;
    if (status === 'in_review') return 70;
    if (idProofUri && selfieUri) return 45;
    if (idProofUri || selfieUri) return 20;
    return 0;
  }, [status, idProofUri, selfieUri]);

  const pickIdProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow gallery access to upload your ID proof.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setIdProofUri(result.assets[0].uri);
      if (status === 'not_started') setStatus('not_started');
    }
  };

  const captureSelfie = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow camera access to take a selfie.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      cameraType: ImagePicker.CameraType.front,
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setSelfieUri(result.assets[0].uri);
      if (status === 'not_started') setStatus('not_started');
    }
  };

  const submitVerification = () => {
    if (!idProofUri || !selfieUri) {
      Alert.alert('Missing documents', 'Please upload ID proof and selfie before submitting.');
      return;
    }

    setStatus('in_review');
    Alert.alert('Submitted', 'Your verification is under review. This may take a few minutes.');

    setTimeout(() => {
      setStatus('verified');
    }, 2500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Identity Verification</Text>
        <Text style={styles.subtitle}>Verify your profile to build trust in the FlatMates community.</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressTopRow}>
            <Text style={styles.progressLabel}>Verification progress</Text>
            <Text style={styles.progressValue}>{progress}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.statusText}>
            {status === 'verified'
              ? 'Verified successfully'
              : status === 'in_review'
                ? 'Under review by support team'
                : 'Pending documents'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Upload ID proof</Text>
          <Text style={styles.hint}>Accepted: Aadhaar, Passport, Driving License</Text>
          <Pressable style={styles.uploadBtn} onPress={pickIdProof}>
            <Text style={styles.uploadText}>{idProofUri ? 'Change ID proof' : 'Upload ID proof'}</Text>
          </Pressable>
          {idProofUri ? <Image source={{ uri: idProofUri }} contentFit="cover" style={styles.previewImage} /> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Selfie verification</Text>
          <Text style={styles.hint}>Take a clear selfie in good lighting.</Text>
          <Pressable style={styles.uploadBtn} onPress={captureSelfie}>
            <Text style={styles.uploadText}>{selfieUri ? 'Retake selfie' : 'Take selfie'}</Text>
          </Pressable>
          {selfieUri ? <Image source={{ uri: selfieUri }} contentFit="cover" style={styles.previewImage} /> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Safety instructions</Text>
          <Text style={styles.instruction}>• Submit only your own valid government-issued ID.</Text>
          <Text style={styles.instruction}>• Ensure all details are readable and not cropped.</Text>
          <Text style={styles.instruction}>• Keep background plain and avoid filters for selfies.</Text>
          <Text style={styles.instruction}>• Your data is encrypted and used for safety checks only.</Text>
        </View>

        <Pressable style={styles.submitBtn} onPress={submitVerification}>
          <Text style={styles.submitText}>
            {status === 'verified' ? 'Done' : status === 'in_review' ? 'Verification in progress' : 'Submit Verification'}
          </Text>
        </Pressable>

        <Pressable style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backText}>Back to Profile</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30, gap: 12 },
  title: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  subtitle: { marginTop: 6, marginBottom: 4, color: '#64748B', lineHeight: 21 },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  progressTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { color: '#334155', fontWeight: '700' },
  progressValue: { color: '#111827', fontWeight: '800' },
  progressTrack: {
    marginTop: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#4F46E5' },
  statusText: { marginTop: 8, color: '#475569', fontSize: 13 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  sectionTitle: { color: '#0F172A', fontWeight: '800', fontSize: 16 },
  hint: { marginTop: 4, color: '#64748B', fontSize: 12 },
  uploadBtn: {
    marginTop: 10,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadText: { color: '#334155', fontWeight: '700', fontSize: 13 },
  previewImage: { marginTop: 10, width: '100%', height: 190, borderRadius: 12 },
  instruction: { marginTop: 8, color: '#475569', lineHeight: 20, fontSize: 13 },
  submitBtn: {
    marginTop: 6,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  backLink: { alignItems: 'center', paddingVertical: 8 },
  backText: { color: '#2563EB', fontWeight: '600' },
});
