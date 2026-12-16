import { describe, expect, it } from 'vitest';
import { buildCalendar, nextStage, undatedStages, zonedDateParts } from './calendar';

function stage(id: number, startsAt: string | null) {
  return { id, stageNumber: id, name: `Etapa ${id}`, track: 'Kartódromo', startsAt };
}

describe('zonedDateParts', () => {
  it('uses the Sao Paulo calendar date', () => {
	expect(zonedDateParts('2026-03-01T01:00:00Z')).toEqual({ year: 2026, month: 1, day: 28 });
  });

  it('returns null for invalid dates', () => {
	expect(zonedDateParts('not a date')).toBeNull();
  });
});

describe('buildCalendar', () => {
  it('returns twelve months with the stages of the year', () => {
	const months = buildCalendar(2026, [
	  stage(2, '2026-03-21T13:00:00Z'),
	  stage(1, '2026-03-07T13:00:00Z'),
	  stage(3, '2027-01-10T13:00:00Z'),
	  stage(4, null),
	]);

	expect(months).toHaveLength(12);
	expect(months[2].name).toBe('Março');
	expect(months[2].stages.map((item) => item.id)).toEqual([1, 2]);
	expect(months.flatMap((month) => month.stages)).toHaveLength(2);
  });
});

describe('undatedStages', () => {
  it('lists the stages without a date', () => {
	expect(undatedStages([stage(1, '2026-01-01T12:00:00Z'), stage(2, null)]).map((item) => item.id)).toEqual([2]);
  });
});

describe('nextStage', () => {
  it('returns the closest upcoming stage', () => {
	const now = new Date('2026-04-01T00:00:00Z');
	const result = nextStage(
	  [stage(1, '2026-03-01T12:00:00Z'), stage(3, '2026-06-01T12:00:00Z'), stage(2, '2026-05-01T12:00:00Z'), stage(4, null)],
	  now,
	);

	expect(result?.id).toBe(2);
  });

  it('returns null when every stage already happened', () => {
	expect(nextStage([stage(1, '2020-01-01T00:00:00Z')], new Date('2026-01-01T00:00:00Z'))).toBeNull();
  });
});
