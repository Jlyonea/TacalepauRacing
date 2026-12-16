import { useEffect, useState } from 'react';
import { listSeasons, pickDefaultSeason } from '../api/championship';
import type { Season } from '../api/types';
import { useAsync } from './useAsync';

/** Loads the seasons and keeps the selected one (current season by default). */
export function useSeasonSelection() {
  const seasons = useAsync(listSeasons, []);
  const [seasonId, setSeasonId] = useState<number | null>(null);

  useEffect(() => {
	if (seasons.data && (seasonId === null || !seasons.data.some((season) => season.id === seasonId))) {
	  setSeasonId(pickDefaultSeason(seasons.data)?.id ?? null);
	}
  }, [seasons.data, seasonId]);

  const season: Season | null = seasons.data?.find((item) => item.id === seasonId) ?? null;

  return {
	seasons: seasons.data ?? [],
	season,
	seasonId,
	setSeasonId,
	loading: seasons.loading,
	error: seasons.error,
	reload: seasons.reload,
  };
}
