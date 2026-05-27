import * as Location from 'expo-location';

import type { SelectedLocation } from '@/types/location';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

export type PlaceSuggestion = {
  placeId: string;
  description: string;
};

export function hasGoogleMapsKey() {
  return Boolean(API_KEY?.trim());
}

export async function searchPlaceSuggestions(query: string): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  if (hasGoogleMapsKey()) {
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(trimmed)}&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') return [];
    return (data.predictions ?? []).map((item: { place_id: string; description: string }) => ({
      placeId: item.place_id,
      description: item.description,
    }));
  }

  const geocoded = await Location.geocodeAsync(trimmed);
  const suggestions: PlaceSuggestion[] = [];
  for (const [index, item] of geocoded.slice(0, 5).entries()) {
    const description = await reverseGeocodeCoordinates(item.latitude, item.longitude);
    suggestions.push({
      placeId: `geo-${index}-${item.latitude}-${item.longitude}`,
      description,
    });
  }
  return suggestions;
}

export async function resolvePlaceSuggestion(suggestion: PlaceSuggestion): Promise<SelectedLocation | null> {
  if (suggestion.placeId.startsWith('geo-')) {
    const parts = suggestion.placeId.split('-');
    const latitude = Number(parts[2]);
    const longitude = Number(parts[3]);
    if (!Number.isNaN(latitude) && !Number.isNaN(longitude)) {
      return {
        address: suggestion.description,
        latitude,
        longitude,
        placeId: suggestion.placeId,
      };
    }
  }

  if (hasGoogleMapsKey() && !suggestion.placeId.startsWith('geo-')) {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${suggestion.placeId}&fields=geometry,formatted_address&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    const result = data.result;
    if (!result?.geometry?.location) return null;
    return {
      address: result.formatted_address ?? suggestion.description,
      latitude: result.geometry.location.lat,
      longitude: result.geometry.location.lng,
      placeId: suggestion.placeId,
    };
  }

  const geocoded = await Location.geocodeAsync(suggestion.description);
  const first = geocoded[0];
  if (!first) return null;
  return {
    address: suggestion.description,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function reverseGeocodeCoordinates(latitude: number, longitude: number): Promise<string> {
  if (hasGoogleMapsKey()) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    const address = data.results?.[0]?.formatted_address;
    if (address) return address;
  }

  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  const first = results[0];
  if (!first) return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  return [
    first.name,
    first.street,
    first.streetNumber,
    first.district,
    first.city,
    first.region,
    first.postalCode,
  ]
    .filter(Boolean)
    .join(', ');
}
