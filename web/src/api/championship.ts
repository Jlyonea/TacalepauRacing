import { db, execute, unwrap } from './client';
import { supabase } from '../lib/supabase';
import {
  DEMO_CATEGORIES,
  DEMO_ENTRIES,
  DEMO_POINTS_TABLE,
  DEMO_RESULTS,
  DEMO_SEASON,
  DEMO_STAGES,
} from '../demo/mockData';
import type { Category, Driver, PointsTableRow, Season, SeasonEntry, Stage, StageResult } from './types';

// Seasons ---------------------------------------------------------------------

export function listSeasons(): Promise<Season[]> {
  if (!supabase) {
    return Promise.resolve([DEMO_SEASON]);
  }
  return unwrap<Season[]>(db().from('seasons').select('*').order('year', { ascending: false }));
}

export function createSeason(season: Pick<Season, 'year' | 'name'>): Promise<void> {
  return execute(db().from('seasons').insert(season));
}

export function updateSeason(id: number, changes: Partial<Pick<Season, 'year' | 'name' | 'discard_enabled'>>): Promise<void> {
  return execute(db().from('seasons').update(changes).eq('id', id));
}

/** Only one season can be current: clears the flag first, then sets it. */
export async function setCurrentSeason(id: number): Promise<void> {
  await execute(db().from('seasons').update({ is_current: false }).eq('is_current', true));
  await execute(db().from('seasons').update({ is_current: true }).eq('id', id));
}

export function deleteSeason(id: number): Promise<void> {
  return execute(db().from('seasons').delete().eq('id', id));
}

/** Current season, or the most recent one when none is flagged. */
export function pickDefaultSeason(seasons: readonly Season[]): Season | null {
  return seasons.find((season) => season.is_current) ?? seasons[0] ?? null;
}

// Categories ------------------------------------------------------------------

export function listCategories(): Promise<Category[]> {
  if (!supabase) {
    return Promise.resolve(DEMO_CATEGORIES);
  }
  return unwrap<Category[]>(db().from('categories').select('*').order('sort_order'));
}

// Drivers and season entries --------------------------------------------------

export function listDrivers(): Promise<Driver[]> {
  if (!supabase) {
    return Promise.resolve(DEMO_ENTRIES.map((entry) => entry.driver));
  }
  return unwrap<Driver[]>(db().from('drivers').select('*').order('full_name'));
}

export async function createDriver(driver: Pick<Driver, 'full_name' | 'nickname'>): Promise<Driver> {
  return unwrap<Driver>(db().from('drivers').insert(driver).select('*').single());
}

export function updateDriver(id: number, changes: Pick<Driver, 'full_name' | 'nickname'>): Promise<void> {
  return execute(db().from('drivers').update(changes).eq('id', id));
}

export function deleteDriver(id: number): Promise<void> {
  return execute(db().from('drivers').delete().eq('id', id));
}

export function listSeasonEntries(seasonId: number): Promise<SeasonEntry[]> {
  if (!supabase) {
    return Promise.resolve(seasonId === DEMO_SEASON.id ? DEMO_ENTRIES : []);
  }
  return unwrap<SeasonEntry[]>(db().from('season_entries').select('*, driver:drivers(*)').eq('season_id', seasonId));
}

export function createSeasonEntry(
  entry: Pick<SeasonEntry, 'season_id' | 'category_id' | 'driver_id' | 'kart_number'>,
): Promise<void> {
  return execute(db().from('season_entries').insert(entry));
}

export function updateSeasonEntry(id: number, changes: Partial<Pick<SeasonEntry, 'category_id' | 'kart_number'>>): Promise<void> {
  return execute(db().from('season_entries').update(changes).eq('id', id));
}

export function deleteSeasonEntry(id: number): Promise<void> {
  return execute(db().from('season_entries').delete().eq('id', id));
}

// Stages ----------------------------------------------------------------------

export function listStages(seasonId: number): Promise<Stage[]> {
  if (!supabase) {
    return Promise.resolve(seasonId === DEMO_SEASON.id ? DEMO_STAGES : []);
  }
  return unwrap<Stage[]>(db().from('stages').select('*').eq('season_id', seasonId).order('stage_number'));
}

export type StageInput = Pick<Stage, 'season_id' | 'stage_number' | 'name' | 'track' | 'starts_at' | 'notes'>;

export function createStage(stage: StageInput): Promise<void> {
  return execute(db().from('stages').insert(stage));
}

export function updateStage(id: number, stage: StageInput): Promise<void> {
  return execute(db().from('stages').update(stage).eq('id', id));
}

export function deleteStage(id: number): Promise<void> {
  return execute(db().from('stages').delete().eq('id', id));
}

// Points table ----------------------------------------------------------------

export function listPointsTable(seasonId: number): Promise<PointsTableRow[]> {
  if (!supabase) {
    return Promise.resolve(seasonId === DEMO_SEASON.id ? DEMO_POINTS_TABLE : []);
  }
  return unwrap<PointsTableRow[]>(db().from('points_table').select('*').eq('season_id', seasonId).order('position'));
}

/** Season ids that have at least one row in the points table. */
export async function listSeasonIdsWithPointsTable(): Promise<Set<number>> {
  if (!supabase) {
    return new Set([DEMO_SEASON.id]);
  }
  const rows = await unwrap<Pick<PointsTableRow, 'season_id'>[]>(db().from('points_table').select('season_id'));
  return new Set(rows.map((row) => row.season_id));
}

export async function replacePointsTable(seasonId: number, rows: readonly { position: number; points: number }[]): Promise<void> {
  await execute(db().from('points_table').delete().eq('season_id', seasonId));
  if (rows.length > 0) {
	await execute(db().from('points_table').insert(rows.map((row) => ({ ...row, season_id: seasonId }))));
  }
}

// Stage results ---------------------------------------------------------------

export function listResultsForStages(stageIds: readonly number[]): Promise<StageResult[]> {
  if (!supabase) {
	return Promise.resolve(DEMO_RESULTS.filter((result) => stageIds.includes(result.stage_id)));
  }
  if (stageIds.length === 0) {
	return Promise.resolve([]);
  }
  return unwrap<StageResult[]>(db().from('stage_results').select('*').in('stage_id', stageIds));
}

export type StageResultInput = Pick<StageResult, 'entry_id' | 'position' | 'position_points' | 'pole' | 'fastest_lap'>;

/** Saves the results of one stage for the given entries: filled rows are upserted, empty rows are deleted. */
export async function saveStageResults(
  stageId: number,
  rows: readonly StageResultInput[],
  emptyEntryIds: readonly number[],
): Promise<void> {
  if (rows.length > 0) {
	await execute(
	  db()
		.from('stage_results')
		.upsert(
		  rows.map((row) => ({ ...row, stage_id: stageId, updated_at: new Date().toISOString() })),
		  { onConflict: 'stage_id,entry_id' },
		),
	);
  }
  if (emptyEntryIds.length > 0) {
	await execute(db().from('stage_results').delete().eq('stage_id', stageId).in('entry_id', emptyEntryIds));
  }
}
