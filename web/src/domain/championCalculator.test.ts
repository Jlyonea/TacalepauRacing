import { describe, expect, it } from 'vitest';
import { EXTRA_STAGE_ID, pickSimulatedStage, simulateChampionship } from './championCalculator';
import type { StandingsResult } from './standings';

const entries = [
  { entryId: 1, driverName: 'Ana', kartNumber: 1 },
  { entryId: 2, driverName: 'Bruno', kartNumber: 2 },
];

const stages = [
  { stageId: 11, stageNumber: 1, name: 'Etapa 1' },
  { stageId: 12, stageNumber: 2, name: 'Etapa 2' },
  { stageId: 13, stageNumber: 3, name: 'Final' },
];

function result(stageId: number, entryId: number, positionPoints: number): StandingsResult {
  return { stageId, entryId, position: null, positionPoints, pole: false, fastestLap: false };
}

const held = [result(11, 1, 25), result(11, 2, 22), result(12, 1, 22), result(12, 2, 25)];

describe('pickSimulatedStage', () => {
  it('picks the first stage without results', () => {
	expect(pickSimulatedStage(entries, stages, held).stageId).toBe(13);
  });

  it('adds an extra stage when every stage was held', () => {
	const all = [...held, result(13, 1, 25)];
	const stage = pickSimulatedStage(entries, stages, all);

	expect(stage.stageId).toBe(EXTRA_STAGE_ID);
	expect(stage.stageNumber).toBe(4);
  });
});

describe('simulateChampionship', () => {
  it('projects the champion with the simulated last stage', () => {
	const output = simulateChampionship({
	  entries,
	  stages,
	  results: held,
	  simulated: [
		{ entryId: 1, position: 2, positionPoints: 22, pole: false, fastestLap: false },
		{ entryId: 2, position: 1, positionPoints: 25, pole: true, fastestLap: false },
	  ],
	  discardEnabled: false,
	});

	expect(output.current.map((row) => row.totalPoints)).toEqual([47, 47]);
	expect(output.final[0].driverName).toBe('Bruno');
	expect(output.final[0].totalPoints).toBe(73);
	expect(output.champions.map((row) => row.driverName)).toEqual(['Bruno']);
  });

  it('applies the discard when enabled', () => {
	const output = simulateChampionship({
	  entries,
	  stages,
	  results: held,
	  simulated: [
		{ entryId: 1, position: 1, positionPoints: 25, pole: false, fastestLap: true },
		{ entryId: 2, position: 2, positionPoints: 22, pole: false, fastestLap: false },
	  ],
	  discardEnabled: true,
	});

	const ana = output.final.find((row) => row.entryId === 1);
	const bruno = output.final.find((row) => row.entryId === 2);
	expect(ana?.totalPoints).toBe(25 + 25 + 1);
	expect(bruno?.totalPoints).toBe(25 + 22);
	expect(output.champions.map((row) => row.driverName)).toEqual(['Ana']);
  });

  it('reports every tied driver as champion', () => {
	const output = simulateChampionship({
	  entries,
	  stages,
	  results: held,
	  simulated: [
		{ entryId: 1, position: 1, positionPoints: 20, pole: false, fastestLap: false },
		{ entryId: 2, position: 2, positionPoints: 20, pole: false, fastestLap: false },
	  ],
	  discardEnabled: false,
	});

	expect(output.champions).toHaveLength(2);
  });

  it('has no champion while nothing was simulated', () => {
	const output = simulateChampionship({
	  entries,
	  stages,
	  results: held,
	  simulated: [{ entryId: 1, position: null, positionPoints: 0, pole: false, fastestLap: false }],
	  discardEnabled: false,
	});

	expect(output.champions).toEqual([]);
  });
});
