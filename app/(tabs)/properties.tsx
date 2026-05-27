import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList } from 'react-native';
import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';

export default function PropertiesScreen() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAds() {
      try {
        const { data, error } = await supabase
          .from('property_ads')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setAds(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchAds();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={AppTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50 px-4 pt-12">
      <View>
        <Text className="text-2xl font-extrabold text-slate-900">Available Properties</Text>
        <Text className="mb-6 text-sm text-slate-500">Find the perfect place to call home</Text>
      </View>

      <FlatList
        data={ads}
        keyExtractor={(item, index) => item?.id?.toString?.() || index.toString()}        className="flex-1"
        renderItem={({ item }) => (
          <View>
            <View className="mb-4 rounded-3xl bg-white p-4 shadow-sm border border-slate-100">
              <Text className="text-lg font-bold text-slate-900">{item.title}</Text>
              <Text className="mb-2 text-sm text-slate-500">{item.location?.address || 'No location'}</Text>
              <View className="flex-row flex-wrap gap-2">
                <View className="rounded-full bg-rose-50 px-3 py-1">
                  <Text className="text-xs font-medium text-rose-600">{item.rentRange}</Text>
                </View>
                <View className="rounded-full bg-slate-100 px-3 py-1">
                  <Text className="text-xs font-medium text-slate-600">{item.bhk}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View className="items-center justify-center py-20">
            <Text className="text-slate-400">No property ads found</Text>
          </View>
        )}
      />
    </View>
  );
}
