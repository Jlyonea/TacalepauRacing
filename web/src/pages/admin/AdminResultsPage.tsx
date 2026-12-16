import { useEffect, useMemo, useState } from 'react';
import { saveStageResults } from '../../api/championship';
import { driverDisplayName, toPointsRules } from '../../api/standingsData';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { MissingPointsTableWarning } from '../../components/admin/MissingPointsTableWarning';
import { CategoryTabs } from '../../components/common/CategoryTabs';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/common/Feedback';
import { SeasonSelect } from '../../components/common/SeasonSelect';
import { bonusPoints, pointsForPosition } from '../../domain/points';
import { parseResultDrafts, type ResultDraft } from '../../domain/stageResults';
import { errorMessage } from '../../hooks/useAsync';
import { useSeasonSelection } from '../../hooks/useSeasonSelection';
import { useSeasonStandings } from '../../hooks/useSeasonStandings';

export function AdminResultsPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const standings = useSeasonStandings(seasonId);
  const { data, categoryId } = standings;
  const [stageId, setStageId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<ResultDraft[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const rules = useMemo(() => (data ? toPointsRules(data.pointsTable) : []), [data]);
  const categoryEntries = useMemo(
	() =>
	  (data?.entries ?? [])
		.filter((entry) => entry.category_id === categoryId)
		.sort((a, b) => a.driver.full_name.localeCompare(b.driver.full_name, 'pt-BR')),
	[data, categoryId],
  );

  useEffect(() => {
	if (data && (stageId === null || !data.stages.some((stage) => stage.id === stageId))) {
	  setStageId(data.stages[0]?.id ?? null);
	}
  }, [data, stageId]);

  // Rebuilds the form from the stored results whenever the stage, category or data changes.
  useEffect(() => {
	const stored = new Map((data?.results ?? []).filter((result) => result.stage_id === stageId).map((result) => [result.entry_id, result]));
	const next = categoryEntries.map((entry): ResultDraft => {
	  const result = stored.get(entry.id);
	  return {
		entryId: entry.id,
		position: result?.position ? String(result.position) : '',
		points: result ? String(result.position_points) : '',
		pole: result?.pole ?? false,
		fastestLap: result?.fastest_lap ?? false,
	  };
	});
	next.sort((a, b) => (Number(a.position) || Number.MAX_SAFE_INTEGER) - (Number(b.position) || Number.MAX_SAFE_INTEGER));
	setDrafts(next);
	setErrors([]);
  }, [data, stageId, categoryEntries]);

  const nameOf = (entryId: number) => {
	const entry = categoryEntries.find((item) => item.id === entryId);
	return entry ? driverDisplayName(entry) : `#${entryId}`;
  };

  function patch(entryId: number, changes: Partial<ResultDraft>) {
	setSuccess(null);
	setDrafts((current) => current.map((draft) => (draft.entryId === entryId ? { ...draft, ...changes } : draft)));
  }

  function changePosition(entryId: number, value: string) {
	const position = Number.parseInt(value, 10);
	patch(entryId, { position: value, points: Number.isFinite(position) ? String(pointsForPosition(rules, position)) : '' });
  }

  function setExclusive(entryId: number | null, field: 'pole' | 'fastestLap') {
	setSuccess(null);
	setDrafts((current) => current.map((draft) => ({ ...draft, [field]: draft.entryId === entryId })));
  }

  function recalculateAll() {
	setDrafts((current) =>
	  current.map((draft) => {
		const position = Number.parseInt(draft.position, 10);
		return Number.isFinite(position) ? { ...draft, points: String(pointsForPosition(rules, position)) } : draft;
	  }),
	);
  }

  async function save() {
	if (stageId === null) {
	  return;
	}
	setSuccess(null);
	const parsed = parseResultDrafts(drafts, nameOf);
	setErrors(parsed.errors);
	if (parsed.errors.length > 0) {
	  return;
	}
	setSaving(true);
	try {
	  await saveStageResults(
		stageId,
		parsed.filled.map((item) => ({
		  entry_id: item.entryId,
		  position: item.position,
		  position_points: item.positionPoints,
		  pole: item.pole,
		  fastest_lap: item.fastestLap,
		})),
		parsed.emptyEntryIds,
	  );
	  setSuccess('Resultados salvos.');
	  standings.reload();
	} catch (reason) {
	  setErrors([errorMessage(reason)]);
	} finally {
	  setSaving(false);
	}
  }

  const poleEntryId = drafts.find((draft) => draft.pole)?.entryId ?? null;
  const fastestLapEntryId = drafts.find((draft) => draft.fastestLap)?.entryId ?? null;

  return (
	<>
	  <AdminPageHeader title="Resultados" description="Informe a posição (os pontos vêm da tabela e podem ser editados), a pole e a volta mais rápida.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </AdminPageHeader>
	  <ErrorAlert message={selection.error ?? standings.error} />
	  {!selection.loading && selection.seasons.length === 0 && <EmptyState>Crie uma temporada primeiro.</EmptyState>}
	  {standings.loading && <LoadingState />}

	  {season && data && (
		<>
		  {rules.length === 0 && <MissingPointsTableWarning seasonName={season.name} />}
		  {data.stages.length === 0 ? (
			<EmptyState>Cadastre as etapas da temporada antes de lançar resultados.</EmptyState>
		  ) : (
			<>
			  <div className="d-flex flex-wrap align-items-end gap-3 mb-3">
				<div>
				  <label htmlFor="results-stage" className="form-label small text-secondary mb-1">
					Etapa
				  </label>
				  <select id="results-stage" className="form-select" value={stageId ?? ''} onChange={(event) => setStageId(Number(event.target.value))}>
					{data.stages.map((stage) => (
					  <option key={stage.id} value={stage.id}>
						Etapa {stage.stage_number} - {stage.name}
					  </option>
					))}
				  </select>
				</div>
				<CategoryTabs categories={standings.categories} value={categoryId} onChange={standings.setCategoryId} />
			  </div>

			  {errors.length > 0 && (
				<div className="alert alert-danger" role="alert">
				  <ul className="mb-0">
					{errors.map((message) => (
					  <li key={message}>{message}</li>
					))}
				  </ul>
				</div>
			  )}
			  <SuccessAlert message={success} />

			  {drafts.length === 0 ? (
				<EmptyState>Nenhum piloto inscrito nesta categoria. Cadastre em Pilotos.</EmptyState>
			  ) : (
				<div className="panel">
				  <div className="table-responsive">
					<table className="table table-dark align-middle mb-3 results-table">
					  <thead>
						<tr>
						  <th scope="col">Piloto</th>
						  <th scope="col" className="text-center">Posição</th>
						  <th scope="col" className="text-center">Pontos</th>
						  <th scope="col" className="text-center">Pole (+1)</th>
						  <th scope="col" className="text-center">Volta rápida (+1)</th>
						  <th scope="col" className="text-center">Total</th>
						</tr>
					  </thead>
					  <tbody>
						{drafts.map((draft) => {
						  const points = Number.parseInt(draft.points, 10);
						  const total = (Number.isFinite(points) ? points : 0) + bonusPoints(draft.pole, draft.fastestLap);
						  return (
							<tr key={draft.entryId}>
							  <td className="fw-semibold">{nameOf(draft.entryId)}</td>
							  <td className="text-center">
								<input
								  type="number"
								  min={1}
								  className="form-control form-control-sm input-narrow mx-auto"
								  aria-label={`Posição de ${nameOf(draft.entryId)}`}
								  value={draft.position}
								  onChange={(event) => changePosition(draft.entryId, event.target.value)}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="number"
								  min={0}
								  className="form-control form-control-sm input-narrow mx-auto"
								  aria-label={`Pontos de ${nameOf(draft.entryId)}`}
								  value={draft.points}
								  onChange={(event) => patch(draft.entryId, { points: event.target.value })}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="radio"
								  className="form-check-input"
								  name="result-pole"
								  aria-label={`Pole de ${nameOf(draft.entryId)}`}
								  checked={draft.pole}
								  onChange={() => setExclusive(draft.entryId, 'pole')}
								/>
							  </td>
							  <td className="text-center">
								<input
								  type="radio"
								  className="form-check-input"
								  name="result-fastest-lap"
								  aria-label={`Volta mais rápida de ${nameOf(draft.entryId)}`}
								  checked={draft.fastestLap}
								  onChange={() => setExclusive(draft.entryId, 'fastestLap')}
								/>
							  </td>
							  <td className="text-center fw-bold">{total}</td>
							</tr>
						  );
						})}
					  </tbody>
					</table>
				  </div>
				  <div className="d-flex flex-wrap gap-2">
					<button type="button" className="btn btn-sm btn-outline-light" disabled={poleEntryId === null} onClick={() => setExclusive(null, 'pole')}>
					  Limpar pole
					</button>
					<button type="button" className="btn btn-sm btn-outline-light" disabled={fastestLapEntryId === null} onClick={() => setExclusive(null, 'fastestLap')}>
					  Limpar volta rápida
					</button>
					<button type="button" className="btn btn-sm btn-outline-light" disabled={rules.length === 0} onClick={recalculateAll}>
					  Recalcular pontos pela tabela
					</button>
					<button type="button" className="btn btn-brand ms-auto" onClick={save} disabled={saving}>
					  {saving ? 'Salvando...' : 'Salvar resultados'}
					</button>
				  </div>
				  <p className="small text-secondary mt-3 mb-0">Pilotos sem posição, pontos, pole ou volta rápida ficam sem resultado nesta etapa.</p>
				</div>
			  )}
			</>
		  )}
		</>
	  )}
	</>
  );
}
