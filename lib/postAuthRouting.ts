import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';

type ProfileRow = {
  id: string;
  full_name: string | null;
  onboarding_complete: boolean | null;
};

/**
 * Call this right after a successful login (Google OAuth or Phone OTP).
 *
 * Routing rules:
 *  1. No authenticated user          -> /auth
 *  2. No profile, or onboarding not
 *     finished                       -> /complete-profile
 *  3. Profile complete               -> /(tabs)/roommates
 */
export async function routeAfterAuth() {
  const user = await getCurrentUser();
  if (!user) {
    router.replace('/auth');
    return;
  }

  const profile = await fetchProfile(user.id);
  const isOnboarded = Boolean(profile?.full_name && profile?.onboarding_complete);

  router.replace(isOnboarded ? '/(tabs)/roommates' : '/complete-profile');
}

async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    console.warn('routeAfterAuth: could not load auth user —', error.message);
    return null;
  }

  return user;
}

async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, onboarding_complete')
    .eq('id', userId)
    .maybeSingle();

  // A real fetch error (RLS, network, etc.) is worth knowing about — a
  // brand-new user with no row yet is expected and not an error.
  if (error) {
    console.warn('routeAfterAuth: could not load profile —', error.message);
  }

  return data;
}
