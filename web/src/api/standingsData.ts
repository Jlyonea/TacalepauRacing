import type { StandingsEntry, StandingsResult, StandingsStage } from '../domain/standings';
import type { PointsRule } from '../domain/points';
import { listPointsTable, listResultsForStages, listSeasonEntries, listStages } from './championship';
import type { PointsTableRow, SeasonEntry, Stage, StageResult } from './types';

/** Everything needed to build the standings of a season. */
export interface SeasonStandingsData {
  stages: Stage[];
  entries: SeasonEntry[];
  results: StageResult[];
  pointsTable: PointsTableRow[];
}

export async function loadSeasonStandingsData(seasonId: number): Promise<SeasonStandingsData> {
  const [stages, entries, pointsTable] = await Promise.all([
	listStages(seasonId),
	listSeasonEntries(seasonId),
	listPointsTable(seasonId),
  ]);
  const results = await listResultsForStages(stages.map((stage) => stage.id));
  return { stages, entries, results, pointsTable };
}

export function driverDisplayName(entry: SeasonEntry): string {
  const nickname = entry.driver.nickname?.trim();
  return nickname ? `${entry.driver.full_name} "${nickname}"` : entry.driver.full_name;
}

export function toStandingsEntries(entries: readonly SeasonEntry[], categoryId: number): StandingsEntry[] {
  return entries
	.filter((entry) => entry.category_id === categoryId)
	.map((entry) => ({ entryId: entry.id, driverName: driverDisplayName(entry), kartNumber: entry.kart_number }));
}

export function toStandingsStages(stages: readonly Stage[]): StandingsStage[] {
  return stages.map((stage) => ({ stageId: stage.id, stageNumber: stage.stage_number, name: stage.name }));
}

export function toStandingsResults(results: readonly StageResult[]): StandingsResult[] {
  return results.map((result) => ({
	stageId: result.stage_id,
	entryId: result.entry_id,
	position: result.position,
	positionPoints: result.position_points,
	pole: result.pole,
	fastestLap: result.fastest_lap,
  }));
}

export function toPointsRules(rows: readonly PointsTableRow[]): PointsRule[] {
  return rows.map((row) => ({ position: row.position, points: row.points }));
}
