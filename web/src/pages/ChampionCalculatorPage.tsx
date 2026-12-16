import { useEffect, useMemo, useState } from 'react';
import { toPointsRules, toStandingsEntries, toStandingsResults, toStandingsStages } from '../api/standingsData';
import { CategoryTabs } from '../components/common/CategoryTabs';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { InfoTooltip } from '../components/common/InfoTooltip';
import { PageHeader } from '../components/common/PageHeader';
import { SeasonSelect } from '../components/common/SeasonSelect';
import { StandingsLegend, StandingsTable } from '../components/standings/StandingsTable';
import { simulateChampionship, type SimulatedResult } from '../domain/championCalculator';
import { pointsForPosition } from '../domain/points';
import { DISCARD_RULE_TEXT } from '../domain/standings';
import { useSeasonSelection } from '../hooks/useSeasonSelection';
import { useSeasonStandings } from '../hooks/useSeasonStandings';

interface DraftRow {
  position: string;
  points: string;
}

function parseOptionalInt(value: string): number | null {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ChampionCalculatorPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const standings = useSeasonStandings(seasonId);
  const { data, categoryId } = standings;

  const [discardEnabled, setDiscardEnabled] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, DraftRow>>({});
  const [poleEntryId, setPoleEntryId] = useState<number | null>(null);
  const [fastestLapEntryId, setFastestLapEntryId] = useState<number | null>(null);

  useEffect(() => {
	setDiscardEnabled(season?.discard_enabled ?? false);
  }, [season]);

  useEffect(() => {
	setDrafts({});
	setPoleEntryId(null);
	setFastestLapEntryId(null);
  }, [seasonId, categoryId]);

  const rules = useMemo(() => (data ? toPointsRules(data.pointsTable) : []), [data]);
  const entries = useMemo(() => (data && categoryId !== null ? toStandingsEntries(data.entries, categoryId) : []), [data, categoryId]);

  const simulation = useMemo(() => {
	if (!data || categoryId === null) {
	  return null;
	}
	const simulated: SimulatedResult[] = entries.map((entry) => {
	  const draft = drafts[entry.entryId];
	  return {
		entryId: entry.entryId,
		position: draft ? parseOptionalInt(draft.position) : null,
		positionPoints: draft ? (parseOptionalInt(draft.points) ?? 0) : 0,
		pole: poleEntryId === entry.entryId,
		fastestLap: fastestLapEntryId === entry.entryId,
	  };
	});
	return simulateChampionship({
	  entries,
	  stages: toStandingsStages(data.stages),
	  results: toStandingsResults(data.results),
	  simulated,
	  discardEnabled,
	});
  }, [data, categoryId, entries, drafts, poleEntryId, fastestLapEntryId, discardEnabled]);

  const duplicatedPositions = useMemo(() => {
	const positions = Object.values(drafts)
	  .map((draft) => parseOptionalInt(draft.position))
	  .filter((position): position is number => position !== null);
	return positions.length !== new Set(positions).size;
  }, [drafts]);

  function updatePosition(entryId: number, value: string) {
	const position = parseOptionalInt(value);
	setDrafts((current) => ({
	  ...current,
	  [entryId]: { position: value, points: position === null ? '' : String(pointsForPosition(rules, position)) },
	}));
  }

  function updatePoints(entryId: number, value: string) {
	setDrafts((current) => ({ ...current, [entryId]: { position: current[entryId]?.position ?? '', points: value } }));
  }

  function clearSimulation() {
	setDrafts({});
	setPoleEntryId(null);
	setFastestLapEntryId(null);
  }

  const currentByEntry = new Map(simulation?.current.map((row) => [row.entryId, row]) ?? []);
  const championIds = new Set(simulation?.champions.map((row) => row.entryId) ?? []);

  return (
	<>
	  <PageHeader title="Calculadora de campeões" subtitle="Informe o resultado da última etapa e veja quem leva o título.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={selection.error ?? standings.error} />
		{!selection.loading && selection.seasons.length === 0 && <EmptyState>Nenhuma temporada cadastrada ainda.</EmptyState>}
		{season && (
		  <>
			<div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
			  <CategoryTabs categories={standings.categories} value={categoryId} onChange={standings.setCategoryId} />
			  <div className="form-check form-switch d-inline-flex align-items-center gap-2 mb-0">
				<input
				  id="calculator-discard"
				  className="form-check-input"
				  type="checkbox"
				  role="switch"
				  checked={discardEnabled}
				  onChange={(event) => setDiscardEnabled(event.target.checked)}
				/>
				<label className="form-check-label" htmlFor="calculator-discard">
				  Calcular com descarte
				</label>
				<InfoTooltip text={DISCARD_RULE_TEXT} label="Como funciona o descarte" />
			  </div>
			</div>

			{standings.loading && <LoadingState />}
			{data && rules.length === 0 && (
			  <div className="alert alert-warning small">
				A tabela de pontos desta temporada ainda não foi cadastrada. Informe os pontos de cada piloto manualmente.
			  </div>
			)}
			{simulation && entries.length === 0 && <EmptyState>Nenhum piloto cadastrado nesta categoria.</EmptyState>}

			{simulation && entries.length > 0 && (
			  <>
				<section className="panel mb-4">
				  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
					<h2 className="h5 mb-0">
					  Simulação: Etapa {simulation.stage.stageNumber}
					  {simulation.stage.name && simulation.stage.name !== `Etapa ${simulation.stage.stageNumber}` && ` - ${simulation.stage.name}`}
					</h2>
					<button type="button" className="btn btn-sm btn-outline-light" onClick={clearSimulation}>
					  Limpar
					</button>
				  </div>
				  {duplicatedPositions && <div className="alert alert-warning small py-2">Há posições repetidas na simulação.</div>}
				  <div className="table-responsive">
					<table className="table table-dark align-middle mb-0 calculator-table">
					  <thead>
						<tr>
						  <th scope="col">Piloto</th>
						  <th scope="col" className="text-center">Pontos atuais</th>
						  <th scope="col" className="text-center">Posição</th>
						  <th scope="col" className="text-center">Pontos</th>
						  <th scope="col" className="text-center">Pole</th>
						  <th scope="col" className="text-center">Volta rápida</th>
						</tr>
					  </thead>
					  <tbody>
						{[...entries]
						  .sort((a, b) => (currentByEntry.get(a.entryId)?.rank ?? 0) - (currentByEntry.get(b.entryId)?.rank ?? 0))
						  .map((entry) => (
							<tr key={entry.entryId}>
							  <td className="fw-semibold">{entry.driverName}</td>
							  <td className="text-center">{currentByEntry.get(entry.entryId)?.totalPoints ?? 0}</td>
							  <td className="text-center">
								<input
								  type="number"
								  min={1}
								  className="form-control form-control-sm input-narrow mx-auto"
								  aria-label={`Posição de ${entry.driverName}`}
								  value={drafts[entry.entryId]?.position ?? ''}
								  onChange={(event) => updatePosition(entry.entryId, event.target.value)}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="number"
								  min={0}
								  className="form-control form-control-sm input-narrow mx-auto"
								  aria-label={`Pontos de ${entry.driverName}`}
								  value={drafts[entry.entryId]?.points ?? ''}
								  onChange={(event) => updatePoints(entry.entryId, event.target.value)}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="radio"
								  className="form-check-input"
								  name="calculator-pole"
								  aria-label={`Pole de ${entry.driverName}`}
								  checked={poleEntryId === entry.entryId}
								  onChange={() => setPoleEntryId(entry.entryId)}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="radio"
								  className="form-check-input"
								  name="calculator-fastest-lap"
								  aria-label={`Volta mais rápida de ${entry.driverName}`}
								  checked={fastestLapEntryId === entry.entryId}
								  onChange={() => setFastestLapEntryId(entry.entryId)}
								/>
							  </td>
							</tr>
						  ))}
					  </tbody>
					</table>
				  </div>
				</section>

				<section>
				  {simulation.champions.length > 0 ? (
					<div className="champion-banner mb-3" role="status">
					  <span className="champion-label">{simulation.champions.length > 1 ? 'Empate no título' : 'Campeão'}</span>
					  <strong className="champion-name">
						{simulation.champions.map((row) => row.driverName).join(' e ')}
					  </strong>
					  <span>{simulation.champions[0].totalPoints} pontos</span>
					</div>
				  ) : (
					<EmptyState>Preencha o resultado da etapa para calcular o campeão.</EmptyState>
				  )}
				  <h2 className="h5 section-title">Classificação final projetada</h2>
				  <StandingsTable
					rows={simulation.final}
					stages={simulation.stages}
					discardEnabled={discardEnabled}
					highlightEntryIds={championIds}
				  />
				  <StandingsLegend discardEnabled={discardEnabled} />
				</section>
			  </>
			)}
		  </>
		)}
	  </div>
	</>
  );
}
