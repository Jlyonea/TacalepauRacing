export const CHAMPIONSHIP_TIME_ZONE = 'America/Sao_Paulo';

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export interface CalendarStage {
  id: number;
  stageNumber: number;
  name: string;
  track: string;
  startsAt: string | null;
}

export interface CalendarMonth {
  /** 0 = January. */
  month: number;
  name: string;
  stages: CalendarStage[];
}

export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
}

/** Calendar date of an instant in the championship time zone (month is 0-based). */
export function zonedDateParts(iso: string, timeZone = CHAMPIONSHIP_TIME_ZONE): ZonedDateParts | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
	return null;
  }

  const parts = new Intl.DateTimeFormat('en-US', {
	timeZone,
	year: 'numeric',
	month: 'numeric',
	day: 'numeric',
  }).formatToParts(date);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value('year'), month: value('month') - 1, day: value('day') };
}

/** Twelve months of the season year, each with its stages ordered by date. */
export function buildCalendar(year: number, stages: readonly CalendarStage[]): CalendarMonth[] {
  const months: CalendarMonth[] = MONTH_NAMES.map((name, month) => ({ month, name, stages: [] }));

  for (const stage of stages) {
	if (!stage.startsAt) {
	  continue;
	}
	const parts = zonedDateParts(stage.startsAt);
	if (parts && parts.year === year) {
	  months[parts.month].stages.push(stage);
	}
  }

  for (const month of months) {
	month.stages.sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? '') || a.stageNumber - b.stageNumber);
  }

  return months;
}

/** Stages without a date, shown apart from the grid. */
export function undatedStages(stages: readonly CalendarStage[]): CalendarStage[] {
  return stages.filter((stage) => !stage.startsAt).sort((a, b) => a.stageNumber - b.stageNumber);
}

/** Next stage that starts at or after the given instant. */
export function nextStage<T extends { startsAt: string | null }>(stages: readonly T[], now: Date = new Date()): T | null {
  const upcoming = stages
	.filter((stage) => stage.startsAt && new Date(stage.startsAt).getTime() >= now.getTime())
	.sort((a, b) => new Date(a.startsAt as string).getTime() - new Date(b.startsAt as string).getTime());
  return upcoming[0] ?? null;
}
