import { describe, expect, it } from 'vitest';
import { computeStandings, leaders, type StandingsResult } from './standings';

const entries = [
  { entryId: 1, driverName: 'Bruno', kartNumber: 10 },
  { entryId: 2, driverName: 'Ana', kartNumber: 7 },
  { entryId: 3, driverName: 'Carlos', kartNumber: null },
];

const stages = [
  { stageId: 102, stageNumber: 2, name: 'Etapa 2' },
  { stageId: 101, stageNumber: 1, name: 'Etapa 1' },
  { stageId: 103, stageNumber: 3, name: 'Etapa 3' },
];

function result(stageId: number, entryId: number, positionPoints: number, pole = false, fastestLap = false): StandingsResult {
  return { stageId, entryId, position: null, positionPoints, pole, fastestLap };
}

describe('computeStandings', () => {
  it('sums position and bonus points and orders the stages by number', () => {
	const rows = computeStandings(
	  entries,
	  stages,
	  [result(101, 1, 25, true, true), result(102, 1, 20), result(101, 2, 22)],
	  { discardEnabled: false },
	);

	expect(rows[0].driverName).toBe('Bruno');
	expect(rows[0].positionPoints).toBe(45);
	expect(rows[0].bonusPoints).toBe(2);
	expect(rows[0].totalPoints).toBe(47);
	expect(rows[0].stages.map((stage) => stage.stageNumber)).toEqual([1, 2, 3]);
  });

  it('discards the lowest position points but keeps the bonus points', () => {
	const rows = computeStandings(
	  entries.slice(0, 1),
	  stages,
	  [result(101, 1, 25), result(102, 1, 10, true, true), result(103, 1, 20)],
	  { discardEnabled: true },
	);

	const [row] = rows;
	expect(row.grossPoints).toBe(57);
	expect(row.discardedPoints).toBe(10);
	expect(row.totalPoints).toBe(47);
	expect(row.stages.find((stage) => stage.stageNumber === 2)?.discarded).toBe(true);
  });

  it('discards a held stage the driver missed (zero points)', () => {
	const rows = computeStandings(
	  entries.slice(0, 2),
	  stages,
	  [result(101, 1, 25), result(102, 1, 20), result(101, 2, 22), result(102, 2, 18), result(103, 2, 15)],
	  { discardEnabled: true },
	);

	const bruno = rows.find((row) => row.entryId === 1);
	expect(bruno?.discardedPoints).toBe(0);
	expect(bruno?.stages.find((stage) => stage.stageNumber === 3)?.discarded).toBe(true);
	expect(bruno?.totalPoints).toBe(45);
  });

  it('never discards stages that were not held yet', () => {
	const rows = computeStandings(entries.slice(0, 1), stages, [result(101, 1, 25), result(102, 1, 20)], {
	  discardEnabled: true,
	});

	const [row] = rows;
	expect(row.stages.find((stage) => stage.stageNumber === 3)?.discarded).toBe(false);
	expect(row.stages.find((stage) => stage.stageNumber === 2)?.discarded).toBe(true);
	expect(row.totalPoints).toBe(25);
  });

  it('does not discard with fewer than two held stages', () => {
	const rows = computeStandings(entries.slice(0, 1), stages, [result(101, 1, 25)], { discardEnabled: true });

	expect(rows[0].discardedPoints).toBe(0);
	expect(rows[0].totalPoints).toBe(25);
  });

  it('does not discard when the option is off', () => {
	const rows = computeStandings(entries.slice(0, 1), stages, [result(101, 1, 25), result(102, 1, 5)], {
	  discardEnabled: false,
	});

	expect(rows[0].totalPoints).toBe(30);
	expect(rows[0].stages.some((stage) => stage.discarded)).toBe(false);
  });

  it('shares the rank between tied drivers and lists them by name', () => {
	const rows = computeStandings(
	  entries,
	  stages,
	  [result(101, 1, 20), result(101, 2, 20), result(101, 3, 25)],
	  { discardEnabled: false },
	);

	expect(rows.map((row) => [row.rank, row.driverName])).toEqual([
	  [1, 'Carlos'],
	  [2, 'Ana'],
	  [2, 'Bruno'],
	]);
  });

  it('ignores results of drivers from other categories', () => {
	const rows = computeStandings(entries.slice(0, 1), stages, [result(101, 99, 25), result(102, 99, 25)], {
	  discardEnabled: true,
	});

	expect(rows[0].totalPoints).toBe(0);
	expect(rows[0].stages.every((stage) => !stage.held)).toBe(true);
  });
});

describe('leaders', () => {
  it('returns every driver ranked first', () => {
	const rows = computeStandings(entries, stages, [result(101, 1, 25), result(101, 2, 25)], { discardEnabled: false });

	expect(leaders(rows).map((row) => row.driverName)).toEqual(['Ana', 'Bruno']);
  });
});
