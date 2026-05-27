import { type Href, router } from 'expo-router';

import type { SelectedLocation } from '@/types/location';

let onSelectCallback: ((location: SelectedLocation) => void) | null = null;

export function openLocationPicker(onSelect: (location: SelectedLocation) => void) {
  onSelectCallback = onSelect;
  router.push('/location-picker' as Href);
}

export function completeLocationPicker(location: SelectedLocation) {
  onSelectCallback?.(location);
  onSelectCallback = null;
}

export function cancelLocationPicker() {
  onSelectCallback = null;
}
