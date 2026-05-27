import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';
import { openLocationPicker } from '@/lib/location-picker-session';
import type { SelectedLocation } from '@/types/location';

type LocationPickerFieldProps = {
  location: SelectedLocation | null;
  onChange: (location: SelectedLocation | null) => void;
  error?: string;
  index?: number;
};

export function LocationPickerField({ location, onChange, error, index = 0 }: LocationPickerFieldProps) {
  return (
    <FadeIn index={index}>
      <View className="mb-6 overflow-hidden rounded-3xl border border-slate-100 bg-white">
        <View className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          <Text className="text-sm font-bold text-slate-900">
            Locality <Text className="text-accent-500">*</Text>
          </Text>
          <Text className="mt-1 text-xs text-slate-500">Pin your ad on Google Maps — search or drag the pin</Text>
        </View>
        <AnimatedPressable onPress={() => openLocationPicker(onChange)} className="flex-row items-center gap-3 p-4">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50">
            <Ionicons name="map" size={24} color={AppTheme.colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-slate-900" numberOfLines={2}>
              {location?.address ?? 'Select location on map'}
            </Text>
            {location ? (
              <Text className="mt-1 text-xs text-slate-500">
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </Text>
            ) : (
              <Text className="mt-1 text-xs text-brand-600">Tap to open Google Maps picker</Text>
            )}
          </View>
          <Ionicons name="chevron-forward" size={22} color={AppTheme.colors.textMuted} />
        </AnimatedPressable>
        {error ? <Text className="px-4 pb-3 text-sm font-medium text-accent-500">{error}</Text> : null}
      </View>
    </FadeIn>
  );
}
