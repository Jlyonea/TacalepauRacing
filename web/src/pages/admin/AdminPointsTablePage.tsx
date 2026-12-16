import { useEffect, useState } from 'react';
import { listPointsTable, replacePointsTable } from '../../api/championship';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { MissingPointsTableWarning } from '../../components/admin/MissingPointsTableWarning';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/common/Feedback';
import { SeasonSelect } from '../../components/common/SeasonSelect';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { useSeasonSelection } from '../../hooks/useSeasonSelection';

interface DraftRow {
  key: number;
  points: string;
}

let nextKey = 1;

function toDrafts(points: readonly number[]): DraftRow[] {
  return points.map((value) => ({ key: nextKey++, points: String(value) }));
}

export function AdminPointsTablePage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const table = useAsync(async () => (seasonId === null ? [] : listPointsTable(seasonId)), [seasonId]);
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [copyFromId, setCopyFromId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
	if (table.data) {
	  setRows(toDrafts(table.data.map((row) => row.points)));
	}
  }, [table.data]);

  function updateRow(key: number, value: string) {
	setRows((current) => current.map((row) => (row.key === key ? { ...row, points: value } : row)));
  }

  function addRow() {
	setRows((current) => [...current, { key: nextKey++, points: '0' }]);
  }

  function removeLast() {
	setRows((current) => current.slice(0, -1));
  }

  async function copyFromSeason() {
	if (copyFromId === null) {
	  return;
	}
	setError(null);
	try {
	  const source = await listPointsTable(copyFromId);
	  setRows(toDrafts(source.map((row) => row.points)));
	  setSuccess('Tabela copiada. Revise e clique em salvar.');
	} catch (reason) {
	  setError(errorMessage(reason));
	}
  }

  async function save() {
	if (seasonId === null) {
	  return;
	}
	setError(null);
	setSuccess(null);
	const parsed = rows.map((row, index) => ({ position: index + 1, points: Number.parseInt(row.points, 10) }));
	if (parsed.some((row) => !Number.isFinite(row.points) || row.points < 0)) {
	  setError('Informe pontos válidos (números inteiros, 0 ou mais) para todas as posições.');
	  return;
	}
	setSaving(true);
	try {
	  await replacePointsTable(seasonId, parsed);
	  setSuccess('Tabela de pontos salva.');
	  table.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setSaving(false);
	}
  }

  const otherSeasons = selection.seasons.filter((item) => item.id !== seasonId);

  return (
	<>
	  <AdminPageHeader title="Pontos por posição" description="Pontos de cada posição de chegada na temporada. Pole e volta mais rápida valem +1 ponto cada.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </AdminPageHeader>
	  <ErrorAlert message={error ?? selection.error ?? table.error} />
	  <SuccessAlert message={success} />
	  {!selection.loading && selection.seasons.length === 0 && <EmptyState>Crie uma temporada primeiro.</EmptyState>}
	  {(selection.loading || table.loading) && <LoadingState />}

	  {season && table.data && (
		<>
		  {table.data.length === 0 && <MissingPointsTableWarning seasonName={season.name} />}
		  <div className="panel">
			{rows.length === 0 ? (
			  <p className="text-secondary">Nenhuma posição na tabela. Adicione as posições abaixo.</p>
			) : (
			  <div className="points-grid mb-3">
				{rows.map((row, index) => (
				  <label key={row.key} className="points-row">
					<span className="points-position">{index + 1}º</span>
					<input
					  type="number"
					  min={0}
					  className="form-control form-control-sm"
					  aria-label={`Pontos do ${index + 1}º lugar`}
					  value={row.points}
					  onChange={(event) => updateRow(row.key, event.target.value)}
					/>
				  </label>
				))}
			  </div>
			)}
			<div className="d-flex flex-wrap gap-2">
			  <button type="button" className="btn btn-sm btn-outline-light" onClick={addRow}>
				+ Posição
			  </button>
			  <button type="button" className="btn btn-sm btn-outline-light" onClick={removeLast} disabled={rows.length === 0}>
				- Última posição
			  </button>
			  <button type="button" className="btn btn-sm btn-brand ms-auto" onClick={save} disabled={saving}>
				{saving ? 'Salvando...' : 'Salvar tabela'}
			  </button>
			</div>
		  </div>

		  {otherSeasons.length > 0 && (
			<div className="panel mt-3 d-flex flex-wrap align-items-end gap-2">
			  <div>
				<label htmlFor="copy-season" className="form-label small mb-1">
				  Copiar tabela de outra temporada
				</label>
				<select id="copy-season" className="form-select form-select-sm" value={copyFromId ?? ''} onChange={(event) => setCopyFromId(Number(event.target.value) || null)}>
				  <option value="">Selecione...</option>
				  {otherSeasons.map((item) => (
					<option key={item.id} value={item.id}>
					  {item.name}
					</option>
				  ))}
				</select>
			  </div>
			  <button type="button" className="btn btn-sm btn-outline-light" onClick={copyFromSeason} disabled={copyFromId === null}>
				Copiar
			  </button>
			</div>
		  )}
		</>
	  )}
	</>
  );
}
