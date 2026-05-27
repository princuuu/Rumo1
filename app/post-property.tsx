import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';

import { AdFormShell } from '@/components/ad-form/ad-form-shell';
import { LocationPickerField } from '@/components/ad-form/location-picker-field';
import { OptionSection } from '@/components/ad-form/option-section';
import { PhotoPickerField } from '@/components/ad-form/photo-picker-field';
import { FadeIn } from '@/components/ui/fade-in';
import { propertyFormOptions } from '@/constants/ad-form-options';
import type { SelectedLocation } from '@/types/location';
import { supabase } from '@/lib/supabase';

type PropertyForm = {
  title: string;
  location: SelectedLocation | null;
  photos: string[];
  propertyType: string;
  bhk: string;
  furnishing: string;
  tenantPreference: string;
  genderPreference: string;
  rentRange: string;
  depositRange: string;
  availability: string;
  leaseDuration: string;
  parking: string;
  petPolicy: string;
  amenities: string[];
};

const initial: PropertyForm = {
  title: '',
  location: null,
  photos: [],
  propertyType: '',
  bhk: '',
  furnishing: '',
  tenantPreference: '',
  genderPreference: '',
  rentRange: '',
  depositRange: '',
  availability: '',
  leaseDuration: '',
  parking: '',
  petPolicy: '',
  amenities: [],
};

const requiredSingles: (keyof PropertyForm)[] = [
  'propertyType',
  'bhk',
  'furnishing',
  'tenantPreference',
  'genderPreference',
  'rentRange',
  'depositRange',
  'availability',
  'leaseDuration',
  'parking',
  'petPolicy',
];

export default function PostPropertyScreen() {
  const [form, setForm] = useState<PropertyForm>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof PropertyForm | 'location' | 'photos', string>>>({});

  const progress = useMemo(() => {
    const singlesDone = requiredSingles.filter((k) => Boolean(form[k])).length;
    const titleDone = form.title.trim().length >= 6 ? 1 : 0;
    const locationDone = form.location ? 1 : 0;
    const photosDone = form.photos.length > 0 ? 1 : 0;
    const amenitiesDone = form.amenities.length > 0 ? 1 : 0;
    const total = requiredSingles.length + 4;
    return Math.round(((singlesDone + titleDone + locationDone + photosDone + amenitiesDone) / total) * 100);
  }, [form]);

  const setSingle = (key: keyof PropertyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof PropertyForm | 'location' | 'photos', string>> = {};
    if (!form.location) next.location = 'Select property locality on the map';
    if (form.photos.length === 0) next.photos = 'Add at least one property photo';
    if (form.title.trim().length < 6) next.title = 'Add a clear title (min 6 characters)';
    requiredSingles.forEach((key) => {
      if (!form[key]) next[key] = 'Please select an option';
    });
    if (form.amenities.length === 0) next.amenities = 'Select property amenities';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const publish = async () => {
    if (!validate()) return;
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'You must be logged in to post an ad.');
        router.push('/auth/login');
        return;
      }

      const { error } = await supabase
        .from('property_ads')
        .insert([{ 
          ...form, 
          user_id: user.id 
        }]);

      if (error) throw error;

      Alert.alert('Listing published', 'Your property is now visible under Properties.', [
        { text: 'View Properties', onPress: () => router.replace('/(tabs)/properties') },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong while publishing your ad.');
    }
  };

  let sectionIndex = 0;

  return (
    <AdFormShell
      title="Post property"
      subtitle="List flats and homes for rent — location and photos first, then property details."
      progress={progress}
      onSubmit={publish}
      submitLabel="Publish property"
      headerColors={['#F43F5E', '#E11D48']}>
      <LocationPickerField
        location={form.location}
        onChange={(location) => {
          setForm((prev) => ({ ...prev, location }));
          setErrors((prev) => ({ ...prev, location: undefined }));
        }}
        error={errors.location}
        index={sectionIndex++}
      />
      <PhotoPickerField
        photos={form.photos}
        onChange={(photos) => {
          setForm((prev) => ({ ...prev, photos }));
          setErrors((prev) => ({ ...prev, photos: undefined }));
        }}
        error={errors.photos}
        index={sectionIndex++}
        label="Property photos"
      />

      <FadeIn index={sectionIndex++}>
        <View className="mb-6 rounded-3xl border border-rose-100 bg-white p-4">
          <Text className="mb-2 text-base font-bold text-slate-900">
            Listing title <Text className="text-accent-500">*</Text>
          </Text>
          <Text className="mb-3 text-sm text-slate-500">Summarize rent, BHK, and standout features.</Text>
          <TextInput
            value={form.title}
            onChangeText={(text) => setSingle('title', text)}
            placeholder="e.g. Furnished 2 BHK with balcony near metro"
            placeholderTextColor="#94A3B8"
            multiline
            className="min-h-[88px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900"
          />
          {errors.title ? <Text className="mt-2 text-sm font-medium text-accent-500">{errors.title}</Text> : null}
        </View>
      </FadeIn>

      <OptionSection
        title="Property type"
        options={propertyFormOptions.propertyType}
        value={form.propertyType}
        onChange={(v) => setSingle('propertyType', v as string)}
        index={sectionIndex++}
        required
        error={errors.propertyType}
      />
      <OptionSection
        title="BHK / layout"
        options={propertyFormOptions.bhk}
        value={form.bhk}
        onChange={(v) => setSingle('bhk', v as string)}
        index={sectionIndex++}
        required
        error={errors.bhk}
      />
      <OptionSection
        title="Furnishing"
        options={propertyFormOptions.furnishing}
        value={form.furnishing}
        onChange={(v) => setSingle('furnishing', v as string)}
        index={sectionIndex++}
        required
        error={errors.furnishing}
      />
      <OptionSection
        title="Ideal tenant"
        options={propertyFormOptions.tenantPreference}
        value={form.tenantPreference}
        onChange={(v) => setSingle('tenantPreference', v as string)}
        index={sectionIndex++}
        required
        error={errors.tenantPreference}
      />
      <OptionSection
        title="Gender preference"
        options={propertyFormOptions.genderPreference}
        value={form.genderPreference}
        onChange={(v) => setSingle('genderPreference', v as string)}
        index={sectionIndex++}
        required
        error={errors.genderPreference}
      />
      <OptionSection
        title="Monthly rent"
        options={propertyFormOptions.rentRange}
        value={form.rentRange}
        onChange={(v) => setSingle('rentRange', v as string)}
        index={sectionIndex++}
        required
        error={errors.rentRange}
      />
      <OptionSection
        title="Security deposit"
        options={propertyFormOptions.depositRange}
        value={form.depositRange}
        onChange={(v) => setSingle('depositRange', v as string)}
        index={sectionIndex++}
        required
        error={errors.depositRange}
      />
      <OptionSection
        title="Availability"
        options={propertyFormOptions.availability}
        value={form.availability}
        onChange={(v) => setSingle('availability', v as string)}
        index={sectionIndex++}
        required
        error={errors.availability}
      />
      <OptionSection
        title="Lease duration"
        options={propertyFormOptions.leaseDuration}
        value={form.leaseDuration}
        onChange={(v) => setSingle('leaseDuration', v as string)}
        index={sectionIndex++}
        required
        error={errors.leaseDuration}
      />
      <OptionSection
        title="Parking"
        options={propertyFormOptions.parking}
        value={form.parking}
        onChange={(v) => setSingle('parking', v as string)}
        index={sectionIndex++}
        required
        error={errors.parking}
      />
      <OptionSection
        title="Pet policy"
        options={propertyFormOptions.petPolicy}
        value={form.petPolicy}
        onChange={(v) => setSingle('petPolicy', v as string)}
        index={sectionIndex++}
        required
        error={errors.petPolicy}
      />
      <OptionSection
        title="Amenities"
        subtitle="Tick everything available in the property"
        options={propertyFormOptions.amenities}
        value={form.amenities}
        onChange={(v) => setForm((prev) => ({ ...prev, amenities: v as string[] }))}
        multiple
        index={sectionIndex++}
        required
        error={errors.amenities}
      />
    </AdFormShell>
  );
}
