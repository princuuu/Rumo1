import * as Linking from 'expo-linking';
import { supabase } from '@/lib/supabase';

function getAuthParams(url: string) {
  const params: Record<string, string> = {};

  // 1. Safe parsing of standard query parameters (?code=xyz)
  const { queryParams } = Linking.parse(url);
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (typeof value === 'string') {
        params[key] = value;
      }
    }
  }

  // 2. Safe, platform-agnostic extraction of hash fragments (#access_token=xyz)
  const hashIndex = url.indexOf('#');
  if (hashIndex !== -1) {
    const hashString = url.substring(hashIndex + 1);
    // Split key/value pairs by '&' and '=' without relying on web-only URLSearchParams
    const pairs = hashString.split('&');
    for (const pair of pairs) {
      const [key, value] = pair.split('=');
      if (key && value) {
        params[decodeURIComponent(key)] = decodeURIComponent(value);
      }
    }
  }

  return params;
}

export async function createSessionFromUrl(url: string) {
  console.log("PARSING RECEIVED REDIRECT URL:", url);
  const params = getAuthParams(url);
  console.log("EXTRACTED AUTH PARAMS:", params);

  const code = params.code;
  const accessToken = params.access_token || params.hash_access_token; // account for different formats
  const refreshToken = params.refresh_token;

  // PKCE Flow
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return data.session;
  }

  // Implicit / Token Flow
  if (accessToken && refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
    return data.session;
  }

  throw new Error("No usable auth tokens found in the callback URL");
}