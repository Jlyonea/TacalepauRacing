export interface ResultDraft {
  entryId: number;
  position: string;
  points: string;
  pole: boolean;
  fastestLap: boolean;
}

export interface ParsedResult {
  entryId: number;
  position: number | null;
  positionPoints: number;
  pole: boolean;
  fastestLap: boolean;
}

export interface ParsedDrafts {
  filled: ParsedResult[];
  /** Entries with nothing filled in: their stored result is removed. */
  emptyEntryIds: number[];
  errors: string[];
}

function isBlank(value: string): boolean {
  return value.trim() === '';
}

/** Validates the admin form of one stage and category. */
export function parseResultDrafts(drafts: readonly ResultDraft[], driverName: (entryId: number) => string): ParsedDrafts {
  const filled: ParsedResult[] = [];
  const emptyEntryIds: number[] = [];
  const errors: string[] = [];
  const positions = new Map<number, string>();

  for (const draft of drafts) {
	const name = driverName(draft.entryId);
	if (isBlank(draft.position) && isBlank(draft.points) && !draft.pole && !draft.fastestLap) {
	  emptyEntryIds.push(draft.entryId);
	  continue;
	}

	const position = isBlank(draft.position) ? null : Number(draft.position);
	if (position !== null && (!Number.isInteger(position) || position < 1)) {
	  errors.push(`Posição inválida para ${name}.`);
	  continue;
	}

	const points = isBlank(draft.points) ? 0 : Number(draft.points);
	if (!Number.isInteger(points) || points < 0) {
	  errors.push(`Pontos inválidos para ${name}.`);
	  continue;
	}

	if (position !== null) {
	  const other = positions.get(position);
	  if (other) {
		errors.push(`${other} e ${name} estão na mesma posição (${position}º).`);
	  }
	  positions.set(position, name);
	}

	filled.push({ entryId: draft.entryId, position, positionPoints: points, pole: draft.pole, fastestLap: draft.fastestLap });
  }

  if (filled.filter((item) => item.pole).length > 1) {
	errors.push('Só um piloto pode ter a pole.');
  }
  if (filled.filter((item) => item.fastestLap).length > 1) {
	errors.push('Só um piloto pode ter a volta mais rápida.');
  }

  return { filled, emptyEntryIds, errors };
}
