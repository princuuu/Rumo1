import { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, type LatLng, type Region } from 'react-native-maps';

import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';
import {
  fetchPlaceSuggestions,
  resolvePlaceDetails,
  reverseGeocode,
  type PlaceSuggestion,
} from '@/lib/google-places';
import type { SelectedLocation } from '@/types/location';

type LocationPickerFieldProps = {
  location: SelectedLocation | null;
  onChange: (location: SelectedLocation | null) => void;
  error?: string;
  index?: number;
};

const DEFAULT_REGION: Region = {
  latitude: 18.5204,
  longitude: 73.8567,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export function LocationPickerField({
  location,
  onChange,
  error,
  index = 0,
}: LocationPickerFieldProps) {
  const [query, setQuery] = useState(location?.address ?? '');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    // Don't search again right after a selection fills the field.
    if (location && query === location.address) {
      setSuggestions([]);
      return;
    }

    if (!query.trim() || query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      const results = await fetchPlaceSuggestions(query);
      setSuggestions(results);
      setSearching(false);
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Keep the map camera in sync whenever the selected location changes,
  // whether from a search suggestion, current-location, or a map tap/drag.
  useEffect(() => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        300
      );
    }
  }, [location?.latitude, location?.longitude]);

  async function handleSelectSuggestion(suggestion: PlaceSuggestion) {
    setSuggestions([]);
    setQuery(suggestion.description);
    setSearching(true);

    const details = await resolvePlaceDetails(suggestion.placeId);

    setSearching(false);

    if (!details) {
      return;
    }

    onChange({
      address: details.address,
      latitude: details.latitude,
      longitude: details.longitude,
    });
    setQuery(details.address);
  }

  async function handleUseCurrentLocation() {
    try {
      setLocating(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocating(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;

      const address =
        (await reverseGeocode(latitude, longitude)) ??
        `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

      onChange({ address, latitude, longitude });
      setQuery(address);
      setSuggestions([]);
    } catch (err) {
      console.warn('Failed to get current location:', err);
    } finally {
      setLocating(false);
    }
  }

  async function handleMapPositionChange(coordinate: LatLng) {
    setResolving(true);
    const address =
      (await reverseGeocode(coordinate.latitude, coordinate.longitude)) ??
      `${coordinate.latitude.toFixed(5)}, ${coordinate.longitude.toFixed(5)}`;
    setResolving(false);

    onChange({
      address,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
    });
    setQuery(address);
    setSuggestions([]);
  }

  function handleClear() {
    setQuery('');
    setSuggestions([]);
    onChange(null);
  }

  return (
    <FadeIn index={index}>
      <View className="mb-6 overflow-hidden rounded-3xl border border-slate-100 bg-white">
        <View className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          <Text className="text-sm font-bold text-slate-900">
            Locality <Text className="text-accent-500">*</Text>
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            Search your area, or tap the map to drop a pin
          </Text>
        </View>

        <View className="p-4">
          <View className="flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3">
            <Ionicons name="search" size={18} color={AppTheme.colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 150)}
              placeholder="e.g. Koregaon Park, Pune"
              placeholderTextColor="#94A3B8"
              className="flex-1 py-3 text-base text-slate-900"
            />
            {searching && <ActivityIndicator size="small" color={AppTheme.colors.primary} />}
            {!!query && !searching && (
              <Pressable onPress={handleClear} className="p-1">
                <Ionicons name="close-circle" size={18} color={AppTheme.colors.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Suggestions dropdown */}
          {focused && suggestions.length > 0 && (
            <View className="mt-2 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              {suggestions.map((s, i) => (
                <Pressable
                  key={s.placeId}
                  onPress={() => handleSelectSuggestion(s)}
                  className={`flex-row items-center gap-3 px-4 py-3 ${
                    i !== suggestions.length - 1 ? 'border-b border-slate-50' : ''
                  }`}
                >
                  <Ionicons name="location-outline" size={18} color={AppTheme.colors.textMuted} />
                  <Text className="flex-1 text-sm text-slate-800" numberOfLines={2}>
                    {s.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Use current location */}
          <Pressable
            onPress={handleUseCurrentLocation}
            disabled={locating}
            className="mt-3 flex-row items-center gap-2 self-start rounded-full bg-brand-50 px-4 py-2 active:opacity-70"
          >
            {locating ? (
              <ActivityIndicator size="small" color={AppTheme.colors.primary} />
            ) : (
              <Ionicons name="navigate" size={16} color={AppTheme.colors.primary} />
            )}
            <Text className="text-sm font-semibold text-brand-600">
              {locating ? 'Detecting location...' : 'Use current location'}
            </Text>
          </Pressable>

          {/* Map for visual pin placement / fine-tuning */}
          <View className="relative mt-4 h-56 w-full overflow-hidden rounded-2xl border border-slate-200">
            <MapView
              ref={mapRef}
              style={{ flex: 1 }}
              initialRegion={
                location
                  ? {
                      latitude: location.latitude,
                      longitude: location.longitude,
                      latitudeDelta: 0.02,
                      longitudeDelta: 0.02,
                    }
                  : DEFAULT_REGION
              }
              onPress={(e) => handleMapPositionChange(e.nativeEvent.coordinate)}
            >
              {location && (
                <Marker
                  coordinate={{ latitude: location.latitude, longitude: location.longitude }}
                  draggable
                  onDragEnd={(e) => handleMapPositionChange(e.nativeEvent.coordinate)}
                />
              )}
            </MapView>

            {resolving && (
              <View className="absolute bottom-2 right-2 flex-row items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
                <ActivityIndicator size="small" color={AppTheme.colors.primary} />
                <Text className="text-xs font-medium text-slate-600">Resolving address...</Text>
              </View>
            )}
          </View>

          {/* Selected location confirmation */}
          {location && (
            <View className="mt-3 flex-row items-center gap-3 rounded-2xl bg-emerald-50 px-3 py-3">
              <Ionicons name="checkmark-circle" size={20} color="#059669" />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-emerald-800" numberOfLines={2}>
                  {location.address}
                </Text>
                <Text className="text-xs text-emerald-600">
                  {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {error ? <Text className="px-4 pb-3 text-sm font-medium text-accent-500">{error}</Text> : null}
      </View>
    </FadeIn>
  );
}
