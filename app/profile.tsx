import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Image,
} from 'react-native';

import { supabase } from '@/lib/supabase';
import { AppTheme } from '@/constants/theme';
import LogoutButton from '@/components/LogoutButton';

type ProfileDetails = {
  age: number | null;
  gender: string | null;
  city: string | null;
  occupation: string | null;
};

export default function ProfileScreen() {
  const [user, setUser] = useState<any>(null);
  const [details, setDetails] = useState<ProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser();
  }, []);

  async function getUser() {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);

    if (user) {
      const { data, error } = await supabase
        .from('profiles')
        .select('age, gender, city, occupation')
        .eq('id', user.id)
        .maybeSingle();

      if (!error) {
        setDetails(data);
      }
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={AppTheme.colors.primary} />
      </View>
    );
  }

  const photo = user?.user_metadata?.avatar_url;
  const name = user?.user_metadata?.full_name || user?.phone || 'User';
  const email = user?.email;

  return (
    <View className="flex-1 bg-slate-50 px-6 pt-20">
      <View className="items-center">
        {photo ? (
          <Image source={{ uri: photo }} className="h-28 w-28 rounded-full" />
        ) : (
          <View className="h-28 w-28 rounded-full bg-brand-100 items-center justify-center">
            <Text className="text-4xl font-black text-brand-600">{name[0]}</Text>
          </View>
        )}

        <Text className="mt-5 text-3xl font-black">{name}</Text>

        {!!email && <Text className="mt-2 text-slate-500">{email}</Text>}
        {!!user?.phone && <Text className="mt-1 text-slate-500">{user.phone}</Text>}
      </View>

      {details && (
        <View className="mt-8 gap-3">
          <DetailRow label="Age" value={details.age?.toString()} />
          <DetailRow label="Gender" value={details.gender} />
          <DetailRow label="City" value={details.city} />
          <DetailRow label="Occupation" value={details.occupation} />
        </View>
      )}

      <View className="mt-10">
        <LogoutButton />
      </View>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;

  return (
    <View className="flex-row items-center justify-between h-14 px-4 rounded-2xl bg-white border border-slate-100">
      <Text className="text-slate-500 font-medium">{label}</Text>
      <Text className="text-slate-900 font-semibold">{value}</Text>
    </View>
  );
}
