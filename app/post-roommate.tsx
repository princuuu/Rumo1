import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';

import { LocationPickerField } from '@/components/ad-form/location-picker-field';
import { OptionSection } from '@/components/ad-form/option-section';
import { PhotoPickerField } from '@/components/ad-form/photo-picker-field';
import { AdFormShell } from '@/components/ad-form/ad-form-shell';
import { FadeIn } from '@/components/ui/fade-in';
import { roommateFormOptions } from '@/constants/ad-form-options';
import type { SelectedLocation } from '@/types/location';
import { supabase } from '@/lib/supabase';

type RoommateForm = {
  title: string;
  location: SelectedLocation | null;
  photos: string[];
  adType: string;
  genderPreference: string;
  ageGroup: string;
  occupation: string;
  workSchedule: string;
  lifestyle: string;
  smoking: string;
  drinking: string;
  diet: string;
  pets: string;
  guests: string;
  cleanliness: string;
  socialVibe: string;
  budget: string;
  moveIn: string;
  stayDuration: string;
  roomType: string;
  amenities: string[];
};

const initial: RoommateForm = {
  title: '',
  location: null,
  photos: [],
  adType: '',
  genderPreference: '',
  ageGroup: '',
  occupation: '',
  workSchedule: '',
  lifestyle: '',
  smoking: '',
  drinking: '',
  diet: '',
  pets: '',
  guests: '',
  cleanliness: '',
  socialVibe: '',
  budget: '',
  moveIn: '',
  stayDuration: '',
  roomType: '',
  amenities: [],
};

// NOTE: 'budget' intentionally removed — there's no OptionSection rendered
// for it in this form, so it could never be filled. Having it listed here
// as required meant progress could never reach 100% (capped at 95%) and
// validate() always blocked publish, silently. Add it back only once a
// corresponding OptionSection (or input) exists in the JSX below.
const requiredSingles: (keyof RoommateForm)[] = [
  'adType',
  'genderPreference',
  'ageGroup',
  'occupation',
  'workSchedule',
  'lifestyle',
  'smoking',
  'drinking',
  'diet',
  'pets',
  'guests',
  'cleanliness',
  'socialVibe',
  'moveIn',
  'stayDuration',
  'roomType',
];

export default function PostRoommateScreen() {
  const [form, setForm] = useState<RoommateForm>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof RoommateForm | 'location' | 'photos', string>>>({});

  const progress = useMemo(() => {
    const singlesDone = requiredSingles.filter((k) => Boolean(form[k])).length;
    const titleDone = form.title.trim().length >= 6 ? 1 : 0;
    const locationDone = form.location ? 1 : 0;
    const photosDone = form.photos.length > 0 ? 1 : 0;
    const amenitiesDone = form.amenities.length > 0 ? 1 : 0;
    const total = requiredSingles.length + 4;
    return Math.round(((singlesDone + titleDone + locationDone + photosDone + amenitiesDone) / total) * 100);
  }, [form]);

  const setSingle = (key: keyof RoommateForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const next: Partial<Record<keyof RoommateForm | 'location' | 'photos', string>> = {};
    if (!form.location) next.location = 'Select a locality on the map';
    if (form.photos.length === 0) next.photos = 'Add at least one photo';
    if (form.title.trim().length < 6) next.title = 'Add a clear title (min 6 characters)';
    requiredSingles.forEach((key) => {
      if (!form[key]) next[key as keyof RoommateForm] = 'Please select an option';
    });
    if (form.amenities.length === 0) next.amenities = 'Select must-have amenities';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const publish = async () => {
    if (!validate()) return;
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      console.log('AUTH USER:', user);   

      if (!user) {
        Alert.alert('Error', 'You must be logged in to post an ad.');
        router.push('/auth');
        return;
      }

      const { error } = await supabase
        .from('roommate_ads')
        .insert([{ 
          ...form, 
          user_id: user.id 
        }]);

      if (error) throw error;

      Alert.alert('Ad published', 'Your roommate ad is live. People with similar preferences will see it first.', [
        { text: 'View Roommates', onPress: () => router.replace('/(tabs)/roommates') },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong while publishing your ad.');
    }
  };

  let sectionIndex = 0;

  return (
    <AdFormShell
      title="Post roommate ad"
      subtitle="Co-living & flatmate search — pick location and photos first, then match by lifestyle."
      progress={progress}
      onSubmit={publish}
      submitLabel="Publish roommate ad"
      headerColors={['#6366F1', '#7C3AED']}>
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
        label="Profile / flat photos"
      />

      <FadeIn index={sectionIndex++}>
        <View className="mb-6 rounded-3xl border border-brand-100 bg-white p-4">
          <Text className="mb-2 text-base font-bold text-slate-900">
            Ad title <Text className="text-accent-500">*</Text>
          </Text>
          <Text className="mb-3 text-sm text-slate-500">The only free-text field besides location search.</Text>
          <TextInput
            value={form.title}
            onChangeText={(text) => setSingle('title', text)}
            placeholder="e.g. Quiet WFH designer seeking tidy flatmate"
            placeholderTextColor="#94A3B8"
            multiline
            className="min-h-[88px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900"
          />
          {errors.title ? <Text className="mt-2 text-sm font-medium text-accent-500">{errors.title}</Text> : null}
        </View>
      </FadeIn>

      <OptionSection
        title="What are you looking for?"
        options={roommateFormOptions.adType}
        value={form.adType}
        onChange={(v) => setSingle('adType', v as string)}
        index={sectionIndex++}
        required
        error={errors.adType}
      />
      <OptionSection
        title="Gender preference"
        subtitle="Who you are comfortable living with"
        options={roommateFormOptions.genderPreference}
        value={form.genderPreference}
        onChange={(v) => setSingle('genderPreference', v as string)}
        index={sectionIndex++}
        required
        error={errors.genderPreference}
      />
      <OptionSection
        title="Preferred age group"
        options={roommateFormOptions.ageGroup}
        value={form.ageGroup}
        onChange={(v) => setSingle('ageGroup', v as string)}
        index={sectionIndex++}
        required
        error={errors.ageGroup}
      />
      <OptionSection
        title="Occupation"
        options={roommateFormOptions.occupation}
        value={form.occupation}
        onChange={(v) => setSingle('occupation', v as string)}
        index={sectionIndex++}
        required
        error={errors.occupation}
      />
      <OptionSection
        title="Work schedule"
        options={roommateFormOptions.workSchedule}
        value={form.workSchedule}
        onChange={(v) => setSingle('workSchedule', v as string)}
        index={sectionIndex++}
        required
        error={errors.workSchedule}
      />
      <OptionSection
        title="Daily rhythm"
        options={roommateFormOptions.lifestyle}
        value={form.lifestyle}
        onChange={(v) => setSingle('lifestyle', v as string)}
        index={sectionIndex++}
        required
        error={errors.lifestyle}
      />
      <OptionSection
        title="Smoking"
        options={roommateFormOptions.smoking}
        value={form.smoking}
        onChange={(v) => setSingle('smoking', v as string)}
        index={sectionIndex++}
        required
        error={errors.smoking}
      />
      <OptionSection
        title="Drinking"
        options={roommateFormOptions.drinking}
        value={form.drinking}
        onChange={(v) => setSingle('drinking', v as string)}
        index={sectionIndex++}
        required
        error={errors.drinking}
      />
      <OptionSection
        title="Food / diet"
        options={roommateFormOptions.diet}
        value={form.diet}
        onChange={(v) => setSingle('diet', v as string)}
        index={sectionIndex++}
        required
        error={errors.diet}
      />
      <OptionSection
        title="Pets"
        options={roommateFormOptions.pets}
        value={form.pets}
        onChange={(v) => setSingle('pets', v as string)}
        index={sectionIndex++}
        required
        error={errors.pets}
      />
      <OptionSection
        title="Guests & visitors"
        options={roommateFormOptions.guests}
        value={form.guests}
        onChange={(v) => setSingle('guests', v as string)}
        index={sectionIndex++}
        required
        error={errors.guests}
      />
      <OptionSection
        title="Cleanliness"
        options={roommateFormOptions.cleanliness}
        value={form.cleanliness}
        onChange={(v) => setSingle('cleanliness', v as string)}
        index={sectionIndex++}
        required
        error={errors.cleanliness}
      />
      <OptionSection
        title="Social vibe"
        options={roommateFormOptions.socialVibe}
        value={form.socialVibe}
        onChange={(v) => setSingle('socialVibe', v as string)}
        index={sectionIndex++}
        required
        error={errors.socialVibe}
      />
      
      <OptionSection
        title="Move-in timeline"
        options={roommateFormOptions.moveIn}
        value={form.moveIn}
        onChange={(v) => setSingle('moveIn', v as string)}
        index={sectionIndex++}
        required
        error={errors.moveIn}
      />
      <OptionSection
        title="Stay duration"
        options={roommateFormOptions.stayDuration}
        value={form.stayDuration}
        onChange={(v) => setSingle('stayDuration', v as string)}
        index={sectionIndex++}
        required
        error={errors.stayDuration}
      />
      <OptionSection
        title="Room type"
        options={roommateFormOptions.roomType}
        value={form.roomType}
        onChange={(v) => setSingle('roomType', v as string)}
        index={sectionIndex++}
        required
        error={errors.roomType}
      />
      <OptionSection
        title="Must-have amenities"
        subtitle="Tick everything you need in the home"
        options={roommateFormOptions.amenities}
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
