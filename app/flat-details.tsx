import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { AppTheme } from '@/constants/theme';

const images = [
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
];

const amenities = ['WiFi', 'AC', 'Parking', 'Gym', 'Power Backup', 'Lift', 'Security', 'Laundry'];

const similarListings = [
  {
    id: 's1',
    title: 'Modern 1 BHK',
    rent: 'INR 18,000/mo',
    area: 'HSR Layout',
    image: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 's2',
    title: 'Cozy Studio',
    rent: 'INR 14,500/mo',
    area: 'Indiranagar',
    image: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 's3',
    title: 'Premium 2 BHK',
    rent: 'INR 24,000/mo',
    area: 'Koramangala',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  },
];

export default function FlatDetailsScreen() {
  const { width } = useWindowDimensions();
  const [activeImage, setActiveImage] = useState(0);
  const [saved, setSaved] = useState(false);

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveImage(index);
  };

  const shareListing = async () => {
    await Share.share({
      message: 'Check out this flat on FlatMates: Premium 2 BHK in Koramangala for INR 22,000/mo.',
    });
  };

  const callOwner = async () => {
    await Linking.openURL('tel:+919876543210');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScrollEnd}>
            {images.map((imageUrl) => (
              <Image key={imageUrl} source={{ uri: imageUrl }} contentFit="cover" style={[styles.heroImage, { width }]} />
            ))}
          </ScrollView>
          <View style={styles.imageActions}>
            <Pressable style={styles.iconBtn} onPress={() => setSaved((prev) => !prev)}>
              <Text style={styles.iconText}>{saved ? '♥' : '♡'}</Text>
            </Pressable>
            <Pressable style={styles.iconBtn} onPress={shareListing}>
              <Text style={styles.iconText}>↗</Text>
            </Pressable>
          </View>
          <View style={styles.dots}>
            {images.map((imageUrl, index) => (
              <View key={imageUrl} style={[styles.dot, activeImage === index ? styles.dotActive : styles.dotInactive]} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.rent}>INR 22,000 / month</Text>
          <Text style={styles.title}>Premium 2 BHK with Balcony</Text>
          <Text style={styles.meta}>Koramangala, Bangalore</Text>
          <View style={styles.metaRow}>
            <Text style={styles.pill}>Flat Type: 2 BHK</Text>
            <Text style={styles.pill}>Gender: Any</Text>
            <Text style={styles.pill}>Furnished</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            Bright and airy flat with fully-furnished rooms, modular kitchen, and a large balcony. Located near cafes,
            metro, and coworking spaces. Ideal for working professionals looking for a modern shared-living setup.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenityWrap}>
            {amenities.map((item) => (
              <Text key={item} style={styles.amenityPill}>
                {item}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Owner Profile</Text>
          <View style={styles.ownerCard}>
            <View style={styles.ownerAvatar}>
              <Text style={styles.ownerInitial}>A</Text>
            </View>
            <View style={styles.ownerTextWrap}>
              <Text style={styles.ownerName}>Ananya Sharma</Text>
              <Text style={styles.ownerMeta}>Verified owner • Responds in 10 mins</Text>
            </View>
          </View>
          <View style={styles.ctaRow}>
            <AnimatedPressable style={styles.chatBtn} onPress={() => router.push('/chat')}>
              <LinearGradient
                colors={[AppTheme.colors.primary, AppTheme.colors.primaryDark]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
              <Text style={styles.chatText}>Chat</Text>
            </AnimatedPressable>
            <AnimatedPressable style={styles.callBtn} onPress={callOwner}>
              <Text style={styles.callText}>Call</Text>
            </AnimatedPressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.similarHeader}>
            <Text style={styles.sectionTitle}>Similar Listings</Text>
            <Text style={styles.seeAll}>See all</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similarRow}>
            {similarListings.map((item) => (
              <View key={item.id} style={styles.similarCard}>
                <Image source={{ uri: item.image }} contentFit="cover" style={styles.similarImage} />
                <View style={styles.similarBody}>
                  <Text style={styles.similarRent}>{item.rent}</Text>
                  <Text style={styles.similarTitle}>{item.title}</Text>
                  <Text style={styles.similarArea}>{item.area}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppTheme.colors.background },
  content: { paddingBottom: 34 },
  heroImage: { height: 280 },
  imageActions: { position: 'absolute', top: 14, right: 16, flexDirection: 'row', gap: 10 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  dots: { position: 'absolute', bottom: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { backgroundColor: '#FFFFFF' },
  dotInactive: { backgroundColor: 'rgba(255,255,255,0.45)' },
  section: { paddingHorizontal: 16, marginTop: 18 },
  rent: { fontSize: 28, fontWeight: '800', color: AppTheme.colors.primaryDark },
  title: { fontSize: 20, fontWeight: '700', marginTop: 2, color: '#1F2937' },
  meta: { marginTop: 6, color: '#6B7280', fontSize: 14, fontWeight: '500' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  pill: {
    backgroundColor: '#EEF2FF',
    color: '#3730A3',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    fontWeight: '600',
    fontSize: 12,
    overflow: 'hidden',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#111827', marginBottom: 10 },
  description: { color: '#4B5563', lineHeight: 22, fontSize: 14 },
  amenityWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityPill: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  ownerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerInitial: { color: '#FFFFFF', fontWeight: '800', fontSize: 18 },
  ownerTextWrap: { flex: 1 },
  ownerName: { color: '#111827', fontWeight: '700', fontSize: 15 },
  ownerMeta: { color: '#64748B', marginTop: 3, fontSize: 13 },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  chatBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  callBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    backgroundColor: AppTheme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callText: { color: AppTheme.colors.primaryDark, fontWeight: '700', fontSize: 15 },
  similarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { color: '#2563EB', fontWeight: '600', fontSize: 13 },
  similarRow: { gap: 12 },
  similarCard: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  similarImage: { width: '100%', height: 122 },
  similarBody: { padding: 10 },
  similarRent: { color: '#111827', fontWeight: '800' },
  similarTitle: { color: '#334155', marginTop: 3, fontWeight: '700' },
  similarArea: { color: '#64748B', marginTop: 2, fontSize: 12 },
});
