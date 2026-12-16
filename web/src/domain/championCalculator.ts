import {
  computeStandings,
  leaders,
  type StandingsEntry,
  type StandingsResult,
  type StandingsRow,
  type StandingsStage,
} from './standings';

/** Stage id used when every stage of the season already has results and the simulation adds a new one. */
export const EXTRA_STAGE_ID = -1;

export interface SimulatedResult {
  entryId: number;
  position: number | null;
  positionPoints: number;
  pole: boolean;
  fastestLap: boolean;
}

export interface SimulationInput {
  entries: readonly StandingsEntry[];
  stages: readonly StandingsStage[];
  results: readonly StandingsResult[];
  simulated: readonly SimulatedResult[];
  discardEnabled: boolean;
}

export interface SimulationOutput {
  stage: StandingsStage;
  /** Season stages plus the extra simulated stage when one was added. */
  stages: StandingsStage[];
  current: StandingsRow[];
  final: StandingsRow[];
  champions: StandingsRow[];
}

/**
 * Stage that the calculator fills in: the first stage without results in the category,
 * or an extra stage after the last one when all of them were held.
 */
export function pickSimulatedStage(
  entries: readonly StandingsEntry[],
  stages: readonly StandingsStage[],
  results: readonly StandingsResult[],
): StandingsStage {
  const entryIds = new Set(entries.map((entry) => entry.entryId));
  const held = new Set(results.filter((result) => entryIds.has(result.entryId)).map((result) => result.stageId));
  const ordered = [...stages].sort((a, b) => a.stageNumber - b.stageNumber);
  const pending = ordered.find((stage) => !held.has(stage.stageId));
  if (pending) {
	return pending;
  }

  const lastNumber = ordered.length > 0 ? ordered[ordered.length - 1].stageNumber : 0;
  return { stageId: EXTRA_STAGE_ID, stageNumber: lastNumber + 1, name: `Etapa ${lastNumber + 1}` };
}

/** Projects the final standings after adding the simulated results of the last stage. */
export function simulateChampionship(input: SimulationInput): SimulationOutput {
  const { entries, stages, results, simulated, discardEnabled } = input;
  const stage = pickSimulatedStage(entries, stages, results);
  const allStages = stage.stageId === EXTRA_STAGE_ID ? [...stages, stage] : [...stages];
  const entryIds = new Set(entries.map((entry) => entry.entryId));

  const simulatedResults: StandingsResult[] = simulated
	.filter((item) => entryIds.has(item.entryId))
	.filter((item) => item.position !== null || item.positionPoints > 0 || item.pole || item.fastestLap)
	.map((item) => ({
	  stageId: stage.stageId,
	  entryId: item.entryId,
	  position: item.position,
	  positionPoints: Math.max(0, item.positionPoints),
	  pole: item.pole,
	  fastestLap: item.fastestLap,
	}));

  const options = { discardEnabled };
  const current = computeStandings(entries, stages, results, options);
  const final = computeStandings(entries, allStages, [...results, ...simulatedResults], options);

  return { stage, stages: allStages, current, final, champions: simulatedResults.length > 0 ? leaders(final) : [] };
}
