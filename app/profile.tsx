import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

type ListingCard = {
  id: string;
  title: string;
  rent: string;
  area: string;
  image: string;
};

const userListings: ListingCard[] = [
  {
    id: 'u1',
    title: 'Spacious 2 BHK with Balcony',
    rent: 'INR 22,000/mo',
    area: 'Koramangala, Bangalore',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u2',
    title: 'Furnished Studio Apartment',
    rent: 'INR 15,000/mo',
    area: 'HSR Layout, Bangalore',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
  },
];

const savedListings: ListingCard[] = [
  {
    id: 's1',
    title: 'Modern 1 BHK near Metro',
    rent: 'INR 18,500/mo',
    area: 'Indiranagar, Bangalore',
    image: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 's2',
    title: 'Premium PG for Professionals',
    rent: 'INR 12,000/mo',
    area: 'BTM Layout, Bangalore',
    image: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=900&q=80',
  },
];

function MiniListingCard({ item }: { item: ListingCard }) {
  return (
    <View style={styles.listingCard}>
      <Image source={{ uri: item.image }} contentFit="cover" style={styles.listingImage} />
      <View style={styles.listingBody}>
        <Text style={styles.listingRent}>{item.rent}</Text>
        <Text style={styles.listingTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.listingArea} numberOfLines={1}>
          {item.area}
        </Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.headerCard}>
          <Image source={{ uri: 'https://i.pravatar.cc/240?img=47' }} contentFit="cover" style={styles.avatar} />
          <View style={styles.nameRow}>
            <Text style={styles.name}>Ananya Sharma</Text>
            <Pressable style={styles.verifiedBadge} onPress={() => router.push('/identity-verification')}>
              <Text style={styles.verifiedText}>✔ Verified</Text>
            </Pressable>
          </View>
          <Text style={styles.bio}>
            Looking for friendly, clean, and respectful flatmates. Prefer homes close to metro and coworking spaces.
          </Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Occupation</Text>
              <Text style={styles.infoValue}>Product Designer</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>Female</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>ananya@email.com</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>+91 98765 43210</Text>
            </View>
          </View>

          <Pressable style={styles.editButton} onPress={() => router.push('/edit-profile')}>
            <Text style={styles.editText}>Edit Profile</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Listings</Text>
            <Pressable onPress={() => router.push('/saved-listings')}>
              <Text style={styles.linkText}>See all</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalRow}>
            {userListings.map((listing) => (
              <MiniListingCard key={listing.id} item={listing} />
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Saved Listings</Text>
            <Text style={styles.linkText}>See all</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalRow}>
            {savedListings.map((listing) => (
              <MiniListingCard key={listing.id} item={listing} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30, gap: 16 },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignSelf: 'center',
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  name: { fontSize: 24, fontWeight: '800', color: '#111827' },
  verifiedBadge: {
    backgroundColor: '#E8EEFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  verifiedText: { color: '#3730A3', fontSize: 11, fontWeight: '700' },
  bio: { marginTop: 10, textAlign: 'center', color: '#4B5563', lineHeight: 21, fontSize: 14 },
  infoGrid: {
    marginTop: 14,
    gap: 10,
  },
  infoItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  infoLabel: { color: '#64748B', fontSize: 12, fontWeight: '600' },
  infoValue: { color: '#0F172A', fontSize: 14, fontWeight: '700', marginTop: 2 },
  editButton: {
    marginTop: 14,
    backgroundColor: '#111827',
    borderRadius: 14,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: '#111827', fontSize: 19, fontWeight: '800' },
  linkText: { color: '#2563EB', fontWeight: '600', fontSize: 13 },
  horizontalRow: { gap: 12 },
  listingCard: {
    width: 225,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  listingImage: { width: '100%', height: 126 },
  listingBody: { padding: 10 },
  listingRent: { color: '#111827', fontWeight: '800', fontSize: 14 },
  listingTitle: { color: '#334155', marginTop: 4, fontWeight: '700', fontSize: 13 },
  listingArea: { color: '#64748B', marginTop: 3, fontSize: 12 },
});
