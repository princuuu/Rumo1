import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker, type MapPressEvent, type Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { AppTheme } from '@/constants/theme';
import {
  hasGoogleMapsKey,
  resolvePlaceSuggestion,
  reverseGeocodeCoordinates,
  searchPlaceSuggestions,
  type PlaceSuggestion,
} from '@/lib/google-places';
import { cancelLocationPicker, completeLocationPicker } from '@/lib/location-picker-session';
import type { SelectedLocation } from '@/types/location';

const DEFAULT_REGION: Region = {
  latitude: 12.9716,
  longitude: 77.5946,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export default function LocationPickerScreen() {
  const mapRef = useRef<MapView>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadingMap, setLoadingMap] = useState(true);
  const [pin, setPin] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState('');
  const [resolvingAddress, setResolvingAddress] = useState(false);

  const updatePin = useCallback(async (latitude: number, longitude: number) => {
    setPin({ latitude, longitude });
    setResolvingAddress(true);
    const label = await reverseGeocodeCoordinates(latitude, longitude);
    setAddress(label);
    setResolvingAddress(false);
    mapRef.current?.animateToRegion(
      { latitude, longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 },
      350
    );
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const current = await Location.getCurrentPositionAsync({});
        await updatePin(current.coords.latitude, current.coords.longitude);
      } else {
        await updatePin(DEFAULT_REGION.latitude, DEFAULT_REGION.longitude);
      }
      setLoadingMap(false);
    })();
  }, [updatePin]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchPlaceSuggestions(trimmed);
        setSuggestions(results);
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query]);

  const onMapPress = (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    void updatePin(latitude, longitude);
  };

  const onSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    setQuery(suggestion.description);
    setSuggestions([]);
    const resolved = await resolvePlaceSuggestion(suggestion);
    if (resolved) {
      setAddress(resolved.address);
      setPin({ latitude: resolved.latitude, longitude: resolved.longitude });
      mapRef.current?.animateToRegion(
        {
          latitude: resolved.latitude,
          longitude: resolved.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        350
      );
    }
  };

  const confirm = () => {
    if (!pin || !address) return;
    const location: SelectedLocation = {
      address,
      latitude: pin.latitude,
      longitude: pin.longitude,
    };
    completeLocationPicker(location);
    router.back();
  };

  const close = () => {
    cancelLocationPicker();
    router.back();
  };

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView edges={['top']} className="border-b border-slate-100 bg-white">
        <View className="flex-row items-center gap-3 px-4 py-3">
          <AnimatedPressable onPress={close} className="h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
            <Ionicons name="close" size={22} color={AppTheme.colors.text} />
          </AnimatedPressable>
          <View className="flex-1 flex-row items-center rounded-2xl border border-slate-200 bg-slate-50 px-3">
            <Ionicons name="search" size={18} color={AppTheme.colors.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search locality on Google Maps"
              placeholderTextColor={AppTheme.colors.textMuted}
              className="ml-2 flex-1 py-3 text-base text-slate-900"
              autoCorrect={false}
            />
            {searching ? <ActivityIndicator size="small" color={AppTheme.colors.primary} /> : null}
          </View>
        </View>
        {!hasGoogleMapsKey() ? (
          <Text className="px-4 pb-2 text-xs text-amber-700">
            Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY for full Google search. Map pin still works.
          </Text>
        ) : null}
        {suggestions.length > 0 ? (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.placeId}
            keyboardShouldPersistTaps="handled"
            className="max-h-44 border-t border-slate-100"
            renderItem={({ item }) => (
              <Pressable onPress={() => void onSelectSuggestion(item)} className="flex-row items-center gap-3 px-4 py-3">
                <Ionicons name="location-outline" size={18} color={AppTheme.colors.primary} />
                <Text className="flex-1 text-sm text-slate-800">{item.description}</Text>
              </Pressable>
            )}
          />
        ) : null}
      </SafeAreaView>

      <View className="flex-1">
        {loadingMap ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={AppTheme.colors.primary} />
          </View>
        ) : Platform.OS === 'web' ? (
          <View className="flex-1 items-center justify-center bg-slate-100 px-6">
            <Text className="text-center text-slate-600">
              Map picker works best on iOS/Android. Use search above to set a locality.
            </Text>
          </View>
        ) : (
          <MapView
            ref={mapRef}
            style={{ flex: 1 }}
            initialRegion={DEFAULT_REGION}
            onPress={onMapPress}>
            {pin ? (
              <Marker
                coordinate={pin}
                draggable
                onDragEnd={(e) => void updatePin(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)}
              />
            ) : null}
          </MapView>
        )}
      </View>

      <SafeAreaView edges={['bottom']} className="border-t border-slate-100 bg-white px-4 pt-3">
        <View className="mb-3 flex-row items-start gap-2">
          <Ionicons name="pin" size={20} color={AppTheme.colors.primary} />
          <View className="flex-1">
            {resolvingAddress ? (
              <ActivityIndicator size="small" color={AppTheme.colors.primary} />
            ) : (
              <Text className="text-sm font-medium text-slate-800">{address || 'Tap the map or search to pick a locality'}</Text>
            )}
            <Text className="mt-1 text-xs text-slate-500">Drag the pin to fine-tune your location</Text>
          </View>
        </View>
        <AnimatedPressable
          onPress={confirm}
          disabled={!pin || !address}
          className={`items-center rounded-2xl py-4 ${pin && address ? 'bg-brand-600' : 'bg-slate-300'}`}>
          <Text className="text-base font-bold text-white">Confirm locality</Text>
        </AnimatedPressable>
      </SafeAreaView>
    </View>
  );
}
