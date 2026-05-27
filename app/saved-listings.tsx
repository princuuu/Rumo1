import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

type SavedFlat = {
  id: string;
  title: string;
  rent: string;
  area: string;
  image: string;
  flatType: string;
};

const initialSavedFlats: SavedFlat[] = [
  {
    id: 'sv1',
    title: 'Modern 1 BHK near Metro',
    rent: 'INR 18,500/mo',
    area: 'Indiranagar, Bangalore',
    image: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=80',
    flatType: '1 BHK',
  },
  {
    id: 'sv2',
    title: 'Premium PG for Professionals',
    rent: 'INR 12,000/mo',
    area: 'BTM Layout, Bangalore',
    image: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=900&q=80',
    flatType: 'PG',
  },
  {
    id: 'sv3',
    title: 'Cozy Studio Apartment',
    rent: 'INR 15,000/mo',
    area: 'HSR Layout, Bangalore',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
    flatType: 'Studio',
  },
  {
    id: 'sv4',
    title: 'Spacious 2 BHK with Balcony',
    rent: 'INR 22,000/mo',
    area: 'Koramangala, Bangalore',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
    flatType: '2 BHK',
  },
];

export default function SavedListingsScreen() {
  const [savedFlats, setSavedFlats] = useState<SavedFlat[]>(initialSavedFlats);

  const removeFromSaved = (id: string) => {
    setSavedFlats((prev) => prev.filter((item) => item.id !== id));
  };

  if (savedFlats.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyWrap}>
          <View style={styles.emptyIllustration}>
            <Text style={styles.emptyEmoji}>🏡</Text>
          </View>
          <Text style={styles.emptyTitle}>No saved listings yet</Text>
          <Text style={styles.emptySubTitle}>
            Start exploring flats and tap the heart icon to build your wishlist.
          </Text>
          <Pressable style={styles.exploreButton} onPress={() => router.push('/search-results')}>
            <Text style={styles.exploreButtonText}>Explore Flats</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Listings</Text>
        <Text style={styles.subtitle}>{savedFlats.length} homes in your wishlist</Text>
      </View>

      <FlatList
        data={savedFlats}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Image source={{ uri: item.image }} contentFit="cover" style={styles.image} />
              <Pressable style={styles.removeBtn} onPress={() => removeFromSaved(item.id)}>
                <Text style={styles.removeText}>♥</Text>
              </Pressable>
            </View>

            <View style={styles.cardBody}>
              <Text style={styles.rent}>{item.rent}</Text>
              <Text numberOfLines={1} style={styles.cardTitle}>
                {item.title}
              </Text>
              <Text numberOfLines={1} style={styles.area}>
                {item.area}
              </Text>
              <Text style={styles.typePill}>{item.flatType}</Text>

              <Pressable style={styles.contactBtn} onPress={() => router.push('/chat-list')}>
                <Text style={styles.contactText}>Quick Contact</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  title: { fontSize: 30, fontWeight: '800', color: '#0F172A' },
  subtitle: { marginTop: 4, color: '#64748B', fontSize: 14 },
  grid: { paddingHorizontal: 12, paddingBottom: 24 },
  row: { gap: 10 },
  card: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  image: { width: '100%', height: 118 },
  removeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.72)',
  },
  removeText: { color: '#FFFFFF', fontSize: 15 },
  cardBody: { padding: 10 },
  rent: { color: '#111827', fontWeight: '800', fontSize: 14 },
  cardTitle: { marginTop: 4, color: '#334155', fontWeight: '700', fontSize: 13 },
  area: { marginTop: 3, color: '#64748B', fontSize: 12 },
  typePill: {
    alignSelf: 'flex-start',
    marginTop: 8,
    color: '#3730A3',
    backgroundColor: '#EEF2FF',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  contactBtn: {
    marginTop: 10,
    backgroundColor: '#111827',
    borderRadius: 10,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  emptyIllustration: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#E8EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: { fontSize: 23, fontWeight: '800', color: '#111827' },
  emptySubTitle: {
    marginTop: 8,
    textAlign: 'center',
    color: '#64748B',
    lineHeight: 21,
    fontSize: 14,
  },
  exploreButton: {
    marginTop: 18,
    height: 46,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
