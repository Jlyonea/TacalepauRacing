/** Row types of the Supabase tables (see supabase/migrations). */

export type Role = 'user' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  role: Role;
}

export interface Season {
  id: number;
  year: number;
  name: string;
  is_current: boolean;
  discard_enabled: boolean;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
}

export interface Driver {
  id: number;
  full_name: string;
  nickname: string | null;
}

export interface SeasonEntry {
  id: number;
  season_id: number;
  category_id: number;
  driver_id: number;
  kart_number: number | null;
  driver: Driver;
}

export interface Stage {
  id: number;
  season_id: number;
  stage_number: number;
  name: string;
  track: string;
  starts_at: string | null;
  notes: string;
}

export interface PointsTableRow {
  season_id: number;
  position: number;
  points: number;
}

export interface StageResult {
  id: number;
  stage_id: number;
  entry_id: number;
  position: number | null;
  position_points: number;
  pole: boolean;
  fastest_lap: boolean;
}

export interface Sponsor {
  id: number;
  name: string;
  logo_path: string | null;
  website_url: string | null;
  description: string;
  sort_order: number;
  show_on_home: boolean;
}

export interface Broadcast {
  id: number;
  season_id: number | null;
  stage_id: number | null;
  title: string;
  url: string;
  broadcast_date: string | null;
}

export interface PhotoAlbum {
  id: number;
  season_id: number;
  stage_id: number | null;
  title: string;
  url: string;
}

export interface Regulation {
  id: number;
  season_id: number | null;
  title: string;
  file_path: string;
  created_at: string;
}
