import { PUBLIC_BUCKET, requireSupabase, supabase } from '../lib/supabase';
import { DEMO_BROADCASTS, DEMO_PHOTO_ALBUMS, DEMO_REGULATIONS, DEMO_SPONSORS } from '../demo/mockData';
import { db, execute, unwrap } from './client';
import type { Broadcast, PhotoAlbum, Regulation, Sponsor } from './types';

// Storage ---------------------------------------------------------------------

function fileExtension(fileName: string): string {
  const match = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : 'bin';
}

/** Uploads a file to the public bucket under the folder and returns its storage path. */
export async function uploadPublicFile(folder: string, file: File): Promise<string> {
  const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${fileExtension(file.name)}`;
  await execute(
	requireSupabase().storage.from(PUBLIC_BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: false }),
  );
  return path;
}

export async function removePublicFile(path: string | null | undefined): Promise<void> {
  if (!path || /^https?:\/\//i.test(path)) {
	return;
  }
  await execute(requireSupabase().storage.from(PUBLIC_BUCKET).remove([path]));
}

// Sponsors --------------------------------------------------------------------

export type SponsorInput = Omit<Sponsor, 'id'>;

export function listSponsors(onlyHome = false): Promise<Sponsor[]> {
  if (!supabase) {
    return Promise.resolve(DEMO_SPONSORS.filter((sponsor) => !onlyHome || sponsor.show_on_home));
  }
  let query = db().from('sponsors').select('*').order('sort_order').order('name');
  if (onlyHome) {
	query = query.eq('show_on_home', true);
  }
  return unwrap<Sponsor[]>(query);
}

export function createSponsor(sponsor: SponsorInput): Promise<void> {
  return execute(db().from('sponsors').insert(sponsor));
}

export function updateSponsor(id: number, sponsor: SponsorInput): Promise<void> {
  return execute(db().from('sponsors').update(sponsor).eq('id', id));
}

export function deleteSponsor(id: number): Promise<void> {
  return execute(db().from('sponsors').delete().eq('id', id));
}

// Broadcasts ------------------------------------------------------------------

export type BroadcastInput = Omit<Broadcast, 'id'>;

export function listBroadcasts(): Promise<Broadcast[]> {
  if (!supabase) {
	return Promise.resolve(DEMO_BROADCASTS);
  }
  return unwrap<Broadcast[]>(
	db().from('broadcasts').select('*').order('broadcast_date', { ascending: false, nullsFirst: false }).order('id', { ascending: false }),
  );
}

export function createBroadcast(broadcast: BroadcastInput): Promise<void> {
  return execute(db().from('broadcasts').insert(broadcast));
}

export function updateBroadcast(id: number, broadcast: BroadcastInput): Promise<void> {
  return execute(db().from('broadcasts').update(broadcast).eq('id', id));
}

export function deleteBroadcast(id: number): Promise<void> {
  return execute(db().from('broadcasts').delete().eq('id', id));
}

// Photo albums ----------------------------------------------------------------

export type PhotoAlbumInput = Omit<PhotoAlbum, 'id'>;

export function listPhotoAlbums(seasonId: number): Promise<PhotoAlbum[]> {
  if (!supabase) {
    return Promise.resolve(DEMO_PHOTO_ALBUMS.filter((album) => album.season_id === seasonId));
  }
  return unwrap<PhotoAlbum[]>(db().from('photo_albums').select('*').eq('season_id', seasonId).order('id'));
}

export function createPhotoAlbum(album: PhotoAlbumInput): Promise<void> {
  return execute(db().from('photo_albums').insert(album));
}

export function updatePhotoAlbum(id: number, album: PhotoAlbumInput): Promise<void> {
  return execute(db().from('photo_albums').update(album).eq('id', id));
}

export function deletePhotoAlbum(id: number): Promise<void> {
  return execute(db().from('photo_albums').delete().eq('id', id));
}

// Regulations -----------------------------------------------------------------

export function listRegulations(): Promise<Regulation[]> {
  if (!supabase) {
    return Promise.resolve(DEMO_REGULATIONS);
  }
  return unwrap<Regulation[]>(db().from('regulations').select('*').order('created_at', { ascending: false }));
}

export function createRegulation(regulation: Pick<Regulation, 'season_id' | 'title' | 'file_path'>): Promise<void> {
  return execute(db().from('regulations').insert(regulation));
}

export async function deleteRegulation(regulation: Regulation): Promise<void> {
  await execute(db().from('regulations').delete().eq('id', regulation.id));
  await removePublicFile(regulation.file_path);
}
