import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ddjdtjszoxjlcdsfopdo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkamR0anN6b3hqbGNkc2ZvcGRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3ODg0NDYsImV4cCI6MjA5NTM2NDQ0Nn0.TrAKJMBnCrFmfWGQRaPSGtu5r42SgsYOr87Ii7-_hd0';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);