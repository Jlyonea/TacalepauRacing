import { describe, expect, it } from 'vitest';
import { parseResultDrafts, type ResultDraft } from './stageResults';

const names: Record<number, string> = { 1: 'Ana', 2: 'Bruno', 3: 'Carlos' };
const nameOf = (id: number) => names[id];

function draft(entryId: number, position: string, points: string, pole = false, fastestLap = false): ResultDraft {
  return { entryId, position, points, pole, fastestLap };
}

describe('parseResultDrafts', () => {
  it('parses filled rows and lists the empty ones', () => {
	const parsed = parseResultDrafts([draft(1, '1', '25', true), draft(2, '', ''), draft(3, '', '', false, true)], nameOf);

	expect(parsed.errors).toEqual([]);
	expect(parsed.emptyEntryIds).toEqual([2]);
	expect(parsed.filled).toEqual([
	  { entryId: 1, position: 1, positionPoints: 25, pole: true, fastestLap: false },
	  { entryId: 3, position: null, positionPoints: 0, pole: false, fastestLap: true },
	]);
  });

  it('rejects invalid positions and points', () => {
	const parsed = parseResultDrafts([draft(1, '0', '10'), draft(2, '2', '-3'), draft(3, '1.5', '1')], nameOf);

	expect(parsed.errors).toHaveLength(3);
	expect(parsed.filled).toEqual([]);
  });

  it('rejects repeated positions', () => {
	const parsed = parseResultDrafts([draft(1, '1', '25'), draft(2, '1', '25')], nameOf);

	expect(parsed.errors).toEqual(['Ana e Bruno estão na mesma posição (1º).']);
  });

  it('allows only one pole and one fastest lap', () => {
	const parsed = parseResultDrafts([draft(1, '1', '25', true, true), draft(2, '2', '22', true, true)], nameOf);

	expect(parsed.errors).toEqual(['Só um piloto pode ter a pole.', 'Só um piloto pode ter a volta mais rápida.']);
  });
});
