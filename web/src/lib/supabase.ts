import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const PUBLIC_BUCKET = 'public-assets';

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null;

export const NOT_CONFIGURED_MESSAGE =
  'Supabase não configurado: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo web/.env.local.';

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
	throw new Error(NOT_CONFIGURED_MESSAGE);
  }
  return supabase;
}

/** Public URL of a file stored in the public bucket (absolute URLs are returned as they are). */
export function publicFileUrl(path: string | null | undefined): string | null {
  if (!path) {
	return null;
  }
  if (/^https?:\/\//i.test(path)) {
	return path;
  }
  if (!supabase) {
	return null;
  }
  return supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(path).data.publicUrl;
}
