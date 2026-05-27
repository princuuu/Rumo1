import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Alert, ScrollView, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type PhotoPickerFieldProps = {
  photos: string[];
  onChange: (photos: string[]) => void;
  error?: string;
  index?: number;
  maxPhotos?: number;
  label?: string;
};

export function PhotoPickerField({
  photos,
  onChange,
  error,
  index = 1,
  maxPhotos = 8,
  label = 'Photos',
}: PhotoPickerFieldProps) {
  const pickPhotos = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo access to add images to your ad.');
      return;
    }

    const remaining = maxPhotos - photos.length;
    if (remaining <= 0) {
      Alert.alert('Limit reached', `You can add up to ${maxPhotos} photos.`);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.85,
    });

    if (!result.canceled) {
      const uris = result.assets.map((a) => a.uri).filter(Boolean);
      onChange(Array.from(new Set([...photos, ...uris])).slice(0, maxPhotos));
    }
  };

  const removePhoto = (uri: string) => {
    onChange(photos.filter((p) => p !== uri));
  };

  return (
    <FadeIn index={index}>
      <View className="mb-6 rounded-3xl border border-slate-100 bg-white p-4">
        <View className="mb-3 flex-row items-center justify-between">
          <View>
            <Text className="text-sm font-bold text-slate-900">
              {label} <Text className="text-accent-500">*</Text>
            </Text>
            <Text className="mt-1 text-xs text-slate-500">Add up to {maxPhotos} photos</Text>
          </View>
          <Text className="text-xs font-semibold text-slate-400">
            {photos.length}/{maxPhotos}
          </Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          <AnimatedPressable
            onPress={pickPhotos}
            className="h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50">
            <Ionicons name="camera" size={28} color={AppTheme.colors.primary} />
            <Text className="mt-1 text-[11px] font-semibold text-brand-700">Add</Text>
          </AnimatedPressable>
          {photos.map((uri) => (
            <View key={uri} className="relative h-24 w-24">
              <Image source={{ uri }} className="h-24 w-24 rounded-2xl" contentFit="cover" />
              <AnimatedPressable
                onPress={() => removePhoto(uri)}
                className="absolute -right-1 -top-1 h-7 w-7 items-center justify-center rounded-full bg-slate-900">
                <Ionicons name="close" size={16} color="#fff" />
              </AnimatedPressable>
            </View>
          ))}
        </ScrollView>
        {error ? <Text className="mt-2 text-sm font-medium text-accent-500">{error}</Text> : null}
      </View>
    </FadeIn>
  );
}
