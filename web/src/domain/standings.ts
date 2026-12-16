import { bonusPoints } from './points';

export interface StandingsEntry {
  entryId: number;
  driverName: string;
  kartNumber: number | null;
}

export interface StandingsStage {
  stageId: number;
  stageNumber: number;
  name: string;
}

export interface StandingsResult {
  stageId: number;
  entryId: number;
  position: number | null;
  positionPoints: number;
  pole: boolean;
  fastestLap: boolean;
}

export interface StageScore {
  stageId: number;
  stageNumber: number;
  /** True when the stage already has results in this category. */
  held: boolean;
  participated: boolean;
  position: number | null;
  positionPoints: number;
  bonusPoints: number;
  pole: boolean;
  fastestLap: boolean;
  /** Position points of this stage were dropped by the discard rule (bonus points stay). */
  discarded: boolean;
}

export interface StandingsRow {
  rank: number;
  entryId: number;
  driverName: string;
  kartNumber: number | null;
  stages: StageScore[];
  positionPoints: number;
  bonusPoints: number;
  grossPoints: number;
  discardedPoints: number;
  totalPoints: number;
}

export interface StandingsOptions {
  discardEnabled: boolean;
}

/** Discard only makes sense when at least this many stages were held. */
export const MIN_HELD_STAGES_FOR_DISCARD = 2;

export const DISCARD_RULE_TEXT =
  'O descarte remove apenas os pontos de posição da etapa com menor pontuação de cada piloto. ' +
  'Os pontos de pole e de volta mais rápida dessa etapa continuam valendo.';

function compareNames(a: string, b: string): number {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
}

/**
 * Builds the standings of one category.
 * Ties share the same rank and are listed by driver name (no tie-breaker defined yet).
 */
export function computeStandings(
  entries: readonly StandingsEntry[],
  stages: readonly StandingsStage[],
  results: readonly StandingsResult[],
  options: StandingsOptions,
): StandingsRow[] {
  const entryIds = new Set(entries.map((entry) => entry.entryId));
  const categoryResults = results.filter((result) => entryIds.has(result.entryId));
  const heldStageIds = new Set(categoryResults.map((result) => result.stageId));
  const orderedStages = [...stages].sort((a, b) => a.stageNumber - b.stageNumber);
  const heldCount = orderedStages.filter((stage) => heldStageIds.has(stage.stageId)).length;
  const applyDiscard = options.discardEnabled && heldCount >= MIN_HELD_STAGES_FOR_DISCARD;

  const resultByKey = new Map<string, StandingsResult>();
  for (const result of categoryResults) {
	resultByKey.set(`${result.stageId}:${result.entryId}`, result);
  }

  const rows = entries.map((entry): StandingsRow => {
	const scores = orderedStages.map((stage): StageScore => {
	  const result = resultByKey.get(`${stage.stageId}:${entry.entryId}`);
	  return {
		stageId: stage.stageId,
		stageNumber: stage.stageNumber,
		held: heldStageIds.has(stage.stageId),
		participated: result !== undefined,
		position: result?.position ?? null,
		positionPoints: result?.positionPoints ?? 0,
		bonusPoints: result ? bonusPoints(result.pole, result.fastestLap) : 0,
		pole: result?.pole ?? false,
		fastestLap: result?.fastestLap ?? false,
		discarded: false,
	  };
	});

	if (applyDiscard) {
	  let lowest: StageScore | null = null;
	  for (const score of scores) {
		if (score.held && (lowest === null || score.positionPoints < lowest.positionPoints)) {
		  lowest = score;
		}
	  }
	  if (lowest) {
		lowest.discarded = true;
	  }
	}

	const positionPoints = scores.reduce((sum, score) => sum + score.positionPoints, 0);
	const bonus = scores.reduce((sum, score) => sum + score.bonusPoints, 0);
	const discardedPoints = scores.reduce((sum, score) => sum + (score.discarded ? score.positionPoints : 0), 0);
	const grossPoints = positionPoints + bonus;

	return {
	  rank: 0,
	  entryId: entry.entryId,
	  driverName: entry.driverName,
	  kartNumber: entry.kartNumber,
	  stages: scores,
	  positionPoints,
	  bonusPoints: bonus,
	  grossPoints,
	  discardedPoints,
	  totalPoints: grossPoints - discardedPoints,
	};
  });

  rows.sort((a, b) => b.totalPoints - a.totalPoints || compareNames(a.driverName, b.driverName));

  rows.forEach((row, index) => {
	const previous = rows[index - 1];
	row.rank = previous && previous.totalPoints === row.totalPoints ? previous.rank : index + 1;
  });

  return rows;
}

/** Rows that finish in first place (more than one when tied). */
export function leaders(rows: readonly StandingsRow[]): StandingsRow[] {
  return rows.filter((row) => row.rank === 1);
}
