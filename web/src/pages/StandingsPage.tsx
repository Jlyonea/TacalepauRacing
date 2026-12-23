import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { toStandingsEntries, toStandingsResults, toStandingsStages } from '../api/standingsData';
import { CategoryTabs } from '../components/common/CategoryTabs';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { InfoTooltip } from '../components/common/InfoTooltip';
import { PageHeader } from '../components/common/PageHeader';
import { SeasonSelect } from '../components/common/SeasonSelect';
import { StandingsLegend, StandingsTable } from '../components/standings/StandingsTable';
import { computeStandings, DISCARD_RULE_TEXT } from '../domain/standings';
import { useSeasonSelection } from '../hooks/useSeasonSelection';
import { useSeasonStandings } from '../hooks/useSeasonStandings';

export function StandingsPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const standings = useSeasonStandings(seasonId);
  const { data, categoryId } = standings;
  const discardEnabled = season?.discard_enabled ?? false;

  const view = useMemo(() => {
	if (!data || categoryId === null) {
	  return null;
	}
	const entries = toStandingsEntries(data.entries, categoryId);
	const stages = toStandingsStages(data.stages);
	return { stages, rows: computeStandings(entries, stages, toStandingsResults(data.results), { discardEnabled }) };
  }, [data, categoryId, discardEnabled]);

  return (
	<>
	  <PageHeader title="Classificações" subtitle={season ? season.name : 'Pontuação por temporada e categoria.'}>
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={selection.error ?? standings.error} />
		{!selection.loading && selection.seasons.length === 0 && <EmptyState>Nenhuma temporada cadastrada ainda.</EmptyState>}
		{season && (
		  <>
			<div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
			  <CategoryTabs categories={standings.categories} value={categoryId} onChange={standings.setCategoryId} />
			  <div className="d-flex flex-wrap align-items-center gap-3">
				<span className="small text-secondary d-inline-flex align-items-center gap-1">
				  {discardEnabled ? 'Temporada com descarte' : 'Temporada sem descarte'}
				  {discardEnabled && <InfoTooltip text={DISCARD_RULE_TEXT} label="Como funciona o descarte" />}
				</span>
				<Link to="/calculadora" className="btn btn-brand">Abrir calculadora</Link>
			  </div>
			</div>
			{standings.loading && <LoadingState />}
			{view && view.rows.length === 0 && <EmptyState>Nenhum piloto cadastrado nesta categoria.</EmptyState>}
			{view && view.rows.length > 0 && (
			  <>
				<StandingsTable rows={view.rows} stages={view.stages} discardEnabled={discardEnabled} />
				<StandingsLegend discardEnabled={discardEnabled} />
			  </>
			)}
		  </>
		)}
	  </div>
	</>
  );
}
