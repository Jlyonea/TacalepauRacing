import { describe, expect, it } from 'vitest';
import { toStandingsEntries, toStandingsResults, toStandingsStages } from '../api/standingsData';
import { computeStandings } from '../domain/standings';
import { DEMO_ENTRIES, DEMO_RESULTS, DEMO_SEASON, DEMO_STAGES } from './mockData';

describe('demo standings', () => {
  it('reproduces the presentation totals for the Pro category', () => {
	const rows = computeStandings(
	  toStandingsEntries(DEMO_ENTRIES, 1),
	  toStandingsStages(DEMO_STAGES),
	  toStandingsResults(DEMO_RESULTS),
	  { discardEnabled: DEMO_SEASON.discard_enabled },
	);

	expect(rows.map((row) => row.totalPoints)).toEqual([127, 126, 105, 101, 81, 77, 62, 51, 46, 42, 38, 36]);
	expect(rows[0].driverName).toBe('Gustavo Poladian');
	expect(rows[5].driverName).toBe('João Yonéa');
  });
});
