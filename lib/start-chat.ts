import { supabase } from '@/lib/supabase';

type StartChatParams = {
  adId: string | number;
  adType: 'property' | 'roommate';
  adTitle?: string;
  ownerId: string;
};

/**
 * Finds an existing conversation for this (ad, requester) pair, or creates
 * one. Returns the conversation id to navigate to, or null + an alert
 * reason if something's wrong (not logged in, or trying to chat with self).
 */
export async function startChat({
  adId,
  adType,
  adTitle,
  ownerId,
}: StartChatParams): Promise<{ conversationId: string | null; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { conversationId: null, error: 'not_authenticated' };
  }

  if (user.id === ownerId) {
    return { conversationId: null, error: 'own_listing' };
  }

  // Look for an existing thread first so re-opening chat on the same ad
  // doesn't spawn duplicate conversations.
  const { data: existing, error: findError } = await supabase
    .from('conversations')
    .select('id')
    .eq('ad_id', String(adId))
    .eq('ad_type', adType)
    .eq('requester_id', user.id)
    .maybeSingle();

  if (findError) {
    console.warn('startChat: lookup failed —', findError.message);
  }

  if (existing) {
    return { conversationId: existing.id };
  }

  const { data: created, error: insertError } = await supabase
    .from('conversations')
    .insert({
      ad_id: String(adId),
      ad_type: adType,
      ad_title: adTitle ?? null,
      owner_id: ownerId,
      requester_id: user.id,
    })
    .select('id')
    .single();

  if (insertError) {
    console.warn('startChat: insert failed —', insertError.message);
    return { conversationId: null, error: insertError.message };
  }

  return { conversationId: created.id };
}
