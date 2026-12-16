import { describe, expect, it } from 'vitest';
import { bonusPoints, maxPositionPoints, normalizePointsTable, pointsForPosition } from './points';

const table = [
  { position: 1, points: 25 },
  { position: 2, points: 22 },
  { position: 3, points: 20 },
];

describe('pointsForPosition', () => {
  it('returns the points of the position', () => {
	expect(pointsForPosition(table, 2)).toBe(22);
  });

  it('returns zero for positions outside the table', () => {
	expect(pointsForPosition(table, 4)).toBe(0);
  });

  it('returns zero when there is no position', () => {
	expect(pointsForPosition(table, null)).toBe(0);
	expect(pointsForPosition(table, 0)).toBe(0);
	expect(pointsForPosition(table, 1.5)).toBe(0);
  });

  it('returns zero when the table is empty', () => {
	expect(pointsForPosition([], 1)).toBe(0);
  });
});

describe('bonusPoints', () => {
  it('gives one point for pole and one for fastest lap', () => {
	expect(bonusPoints(false, false)).toBe(0);
	expect(bonusPoints(true, false)).toBe(1);
	expect(bonusPoints(false, true)).toBe(1);
	expect(bonusPoints(true, true)).toBe(2);
  });
});

describe('maxPositionPoints', () => {
  it('returns the highest points of the table', () => {
	expect(maxPositionPoints(table)).toBe(25);
	expect(maxPositionPoints([])).toBe(0);
  });
});

describe('normalizePointsTable', () => {
  it('sorts by position and removes invalid and duplicated rows', () => {
	const result = normalizePointsTable([
	  { position: 3, points: 20 },
	  { position: 1, points: 25 },
	  { position: 1, points: 99 },
	  { position: 0, points: 10 },
	  { position: 2, points: -1 },
	]);

	expect(result).toEqual([
	  { position: 1, points: 25 },
	  { position: 3, points: 20 },
	]);
  });
});
