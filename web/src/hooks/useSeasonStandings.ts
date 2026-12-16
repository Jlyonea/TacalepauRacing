import { useEffect, useMemo, useState } from 'react';
import { listCategories } from '../api/championship';
import { loadSeasonStandingsData } from '../api/standingsData';
import { useAsync } from './useAsync';

/** Categories plus the stages, entries, results and points table of the selected season. */
export function useSeasonStandings(seasonId: number | null) {
  const categories = useAsync(listCategories, []);
  const data = useAsync(async () => (seasonId === null ? null : loadSeasonStandingsData(seasonId)), [seasonId]);
  const [categoryId, setCategoryId] = useState<number | null>(null);

  useEffect(() => {
	if (categories.data && categories.data.length > 0 && categoryId === null) {
	  setCategoryId(categories.data[0].id);
	}
  }, [categories.data, categoryId]);

  const category = useMemo(
	() => categories.data?.find((item) => item.id === categoryId) ?? null,
	[categories.data, categoryId],
  );

  return {
	categories: categories.data ?? [],
	category,
	categoryId,
	setCategoryId,
	data: data.data,
	loading: categories.loading || data.loading,
	error: categories.error ?? data.error,
	reload: data.reload,
  };
}
