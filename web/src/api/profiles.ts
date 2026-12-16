import { db, execute, unwrap } from './client';
import type { Profile } from './types';

export function getProfile(userId: string): Promise<Profile | null> {
  return unwrap<Profile | null>(db().from('profiles').select('*').eq('id', userId).maybeSingle());
}

export function updateOwnProfile(userId: string, changes: Pick<Profile, 'full_name' | 'phone' | 'avatar_url'>): Promise<void> {
  return execute(
	db()
	  .from('profiles')
	  .update({ ...changes, updated_at: new Date().toISOString() })
	  .eq('id', userId),
  );
}
