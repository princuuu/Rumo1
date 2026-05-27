import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';
import { openLocationPicker } from '@/lib/location-picker-session';
import type { SelectedLocation } from '@/types/location';

type LocalitySearchBarProps = {
  location: SelectedLocation | null;
  onLocationChange: (location: SelectedLocation | null) => void;
  accent?: 'brand' | 'accent';
  index?: number;
};

export function LocalitySearchBar({
  location,
  onLocationChange,
  accent = 'brand',
  index = 1,
}: LocalitySearchBarProps) {
  const iconColor = accent === 'accent' ? AppTheme.colors.accent : AppTheme.colors.primary;

  const openPicker = () => {
    openLocationPicker((selected) => onLocationChange(selected));
  };

  const clear = () => onLocationChange(null);

  return (
    <FadeIn index={index}>
      <AnimatedPressable
        onPress={openPicker}
        className="mx-5 mt-4 flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3.5">
        <Ionicons name="location" size={22} color={iconColor} />
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-slate-400">Locality</Text>
          <Text className="mt-0.5 text-base font-medium text-slate-900" numberOfLines={2}>
            {location?.address ?? 'Choose location from Google Maps'}
          </Text>
        </View>
        {location ? (
          <AnimatedPressable onPress={clear} className="h-8 w-8 items-center justify-center rounded-full bg-slate-100">
            <Ionicons name="close" size={18} color={AppTheme.colors.textMuted} />
          </AnimatedPressable>
        ) : (
          <Ionicons name="chevron-forward" size={20} color={AppTheme.colors.textMuted} />
        )}
      </AnimatedPressable>
    </FadeIn>
  );
}
