import Constants from 'expo-constants';

// Reuses the same Google Maps API key already configured in app.json.
// Make sure the "Places API" (and "Geocoding API") are ENABLED for this
// key in Google Cloud Console — the Maps SDK key alone won't work for
// autocomplete/search, it only renders map tiles.
const API_KEY =
  Constants.expoConfig?.ios?.config?.googleMapsApiKey ||
  Constants.expoConfig?.android?.config?.googleMaps?.apiKey ||
  '';

export type PlaceSuggestion = {
  placeId: string;
  description: string;
};

export type ResolvedPlace = {
  address: string;
  latitude: number;
  longitude: number;
};

/**
 * Live autocomplete suggestions as the user types.
 */
export async function fetchPlaceSuggestions(
  query: string,
  options?: { latitude?: number; longitude?: number }
): Promise<PlaceSuggestion[]> {
  if (!query.trim() || !API_KEY) return [];

  const params = new URLSearchParams({
    input: query,
    key: API_KEY,
    types: 'geocode',
  });

  if (options?.latitude && options?.longitude) {
    params.set('location', `${options.latitude},${options.longitude}`);
    params.set('radius', '50000');
  }

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params.toString()}`
  );
  const json = await res.json();

  if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
    console.warn('Places Autocomplete error:', json.status, json.error_message);
    return [];
  }

  return (json.predictions ?? []).map((p: any) => ({
    placeId: p.place_id,
    description: p.description,
  }));
}

/**
 * Resolve a selected suggestion (placeId) into a real address + coordinates.
 */
export async function resolvePlaceDetails(placeId: string): Promise<ResolvedPlace | null> {
  if (!API_KEY) return null;

  const params = new URLSearchParams({
    place_id: placeId,
    key: API_KEY,
    fields: 'formatted_address,geometry',
  });

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`
  );
  const json = await res.json();

  if (json.status !== 'OK') {
    console.warn('Place Details error:', json.status, json.error_message);
    return null;
  }

  const { formatted_address, geometry } = json.result;

  return {
    address: formatted_address,
    latitude: geometry.location.lat,
    longitude: geometry.location.lng,
  };
}

/**
 * Reverse-geocode raw coordinates (e.g. from device GPS) into a readable address.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string | null> {
  if (!API_KEY) return null;

  const params = new URLSearchParams({
    latlng: `${latitude},${longitude}`,
    key: API_KEY,
  });

  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?${params.toString()}`
  );
  const json = await res.json();

  if (json.status !== 'OK' || !json.results?.length) {
    console.warn('Reverse geocode error:', json.status, json.error_message);
    return null;
  }

  return json.results[0].formatted_address;
}
