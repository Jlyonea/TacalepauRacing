/** Points for pole position and for the fastest lap (fixed championship rule). */
export const POLE_BONUS_POINTS = 1;
export const FASTEST_LAP_BONUS_POINTS = 1;

export interface PointsRule {
  position: number;
  points: number;
}

/** Points earned by a finishing position, according to the season points table. */
export function pointsForPosition(rules: readonly PointsRule[], position: number | null | undefined): number {
  if (position === null || position === undefined || !Number.isInteger(position) || position < 1) {
	return 0;
  }

  return rules.find((rule) => rule.position === position)?.points ?? 0;
}

export function bonusPoints(pole: boolean, fastestLap: boolean): number {
  return (pole ? POLE_BONUS_POINTS : 0) + (fastestLap ? FASTEST_LAP_BONUS_POINTS : 0);
}

/** Highest points available for a single finishing position (0 when the table is empty). */
export function maxPositionPoints(rules: readonly PointsRule[]): number {
  return rules.reduce((max, rule) => Math.max(max, rule.points), 0);
}

/** Sorts by position and drops invalid or duplicated positions (the first one wins). */
export function normalizePointsTable(rules: readonly PointsRule[]): PointsRule[] {
  const seen = new Set<number>();
  return [...rules]
	.filter((rule) => Number.isInteger(rule.position) && rule.position > 0 && Number.isFinite(rule.points) && rule.points >= 0)
	.filter((rule) => {
	  if (seen.has(rule.position)) {
		return false;
	  }
	  seen.add(rule.position);
	  return true;
	})
	.sort((a, b) => a.position - b.position);
}
