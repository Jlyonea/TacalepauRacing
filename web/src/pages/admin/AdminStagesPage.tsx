import { useState, type FormEvent } from 'react';
import { createStage, deleteStage, listStages, updateStage, type StageInput } from '../../api/championship';
import type { Stage } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { SeasonSelect } from '../../components/common/SeasonSelect';
import { formatStageDate, formatStageTime, fromDateTimeLocalValue, toDateTimeLocalValue } from '../../domain/format';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { useSeasonSelection } from '../../hooks/useSeasonSelection';

interface StageForm {
  stageNumber: string;
  name: string;
  track: string;
  startsAt: string;
  notes: string;
}

const EMPTY_FORM: StageForm = { stageNumber: '', name: '', track: '', startsAt: '', notes: '' };

export function AdminStagesPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const stages = useAsync(async () => (seasonId === null ? [] : listStages(seasonId)), [seasonId]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StageForm>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const nextNumber = (stages.data ?? []).reduce((max, stage) => Math.max(max, stage.stage_number), 0) + 1;

  function update<K extends keyof StageForm>(key: K, value: StageForm[K]) {
	setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(stage: Stage) {
	setEditingId(stage.id);
	setForm({
	  stageNumber: String(stage.stage_number),
	  name: stage.name,
	  track: stage.track,
	  startsAt: toDateTimeLocalValue(stage.starts_at),
	  notes: stage.notes,
	});
  }

  function cancelEdit() {
	setEditingId(null);
	setForm(EMPTY_FORM);
  }

  async function run(action: () => Promise<void>) {
	setError(null);
	setBusy(true);
	try {
	  await action();
	  stages.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  function handleSubmit(event: FormEvent) {
	event.preventDefault();
	if (seasonId === null) {
	  return;
	}
	const stageNumber = Number.parseInt(form.stageNumber || String(nextNumber), 10);
	const input: StageInput = {
	  season_id: seasonId,
	  stage_number: stageNumber,
	  name: form.name.trim() || `Etapa ${stageNumber}`,
	  track: form.track.trim(),
	  starts_at: fromDateTimeLocalValue(form.startsAt),
	  notes: form.notes.trim(),
	};
	void run(async () => {
	  if (editingId === null) {
		await createStage(input);
	  } else {
		await updateStage(editingId, input);
	  }
	  cancelEdit();
	});
  }

  function handleDelete(stage: Stage) {
	if (confirmAction(`Excluir a etapa ${stage.stage_number} (${stage.name})? Os resultados dela também serão excluídos.`)) {
	  void run(() => deleteStage(stage.id));
	}
  }

  return (
	<>
	  <AdminPageHeader title="Etapas" description="As etapas com data e horário aparecem no calendário.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={(id) => { selection.setSeasonId(id); cancelEdit(); }} />
	  </AdminPageHeader>
	  <ErrorAlert message={error ?? selection.error ?? stages.error} />
	  {!selection.loading && selection.seasons.length === 0 && <EmptyState>Crie uma temporada primeiro.</EmptyState>}

	  {season && (
		<form className="panel mb-4" onSubmit={handleSubmit}>
		  <h2 className="h6 mb-3">{editingId === null ? `Nova etapa na ${season.name}` : 'Editar etapa'}</h2>
		  <div className="row g-2">
			<div className="col-sm-2">
			  <label htmlFor="stage-number" className="form-label small">
				Nº
			  </label>
			  <input id="stage-number" type="number" min={1} className="form-control" placeholder={String(nextNumber)} value={form.stageNumber} onChange={(event) => update('stageNumber', event.target.value)} />
			</div>
			<div className="col-sm-5">
			  <label htmlFor="stage-name" className="form-label small">
				Nome
			  </label>
			  <input id="stage-name" className="form-control" placeholder={`Etapa ${form.stageNumber || nextNumber}`} value={form.name} onChange={(event) => update('name', event.target.value)} />
			</div>
			<div className="col-sm-5">
			  <label htmlFor="stage-datetime" className="form-label small">
				Data e horário
			  </label>
			  <input id="stage-datetime" type="datetime-local" className="form-control" value={form.startsAt} onChange={(event) => update('startsAt', event.target.value)} />
			</div>
			<div className="col-sm-6">
			  <label htmlFor="stage-track" className="form-label small">
				Kartódromo
			  </label>
			  <input id="stage-track" className="form-control" value={form.track} onChange={(event) => update('track', event.target.value)} />
			</div>
			<div className="col-sm-6">
			  <label htmlFor="stage-notes" className="form-label small">
				Observações
			  </label>
			  <input id="stage-notes" className="form-control" value={form.notes} onChange={(event) => update('notes', event.target.value)} />
			</div>
		  </div>
		  <div className="d-flex gap-2 mt-3">
			<button type="submit" className="btn btn-brand" disabled={busy}>
			  {editingId === null ? 'Adicionar etapa' : 'Salvar alterações'}
			</button>
			{editingId !== null && (
			  <button type="button" className="btn btn-outline-light" onClick={cancelEdit}>
				Cancelar
			  </button>
			)}
		  </div>
		</form>
	  )}

	  {stages.loading && <LoadingState />}
	  {season && stages.data && stages.data.length === 0 && <EmptyState>Nenhuma etapa cadastrada nesta temporada.</EmptyState>}
	  {stages.data && stages.data.length > 0 && (
		<div className="table-responsive">
		  <table className="table table-dark align-middle">
			<thead>
			  <tr>
				<th scope="col">Nº</th>
				<th scope="col">Etapa</th>
				<th scope="col">Data</th>
				<th scope="col">Kartódromo</th>
				<th scope="col" className="text-end">Ações</th>
			  </tr>
			</thead>
			<tbody>
			  {stages.data.map((stage) => (
				<tr key={stage.id}>
				  <td>{stage.stage_number}</td>
				  <td>{stage.name}</td>
				  <td>
					{formatStageDate(stage.starts_at)} {formatStageTime(stage.starts_at)}
				  </td>
				  <td>{stage.track}</td>
				  <td className="text-end text-nowrap">
					<button type="button" className="btn btn-sm btn-outline-light me-2" disabled={busy} onClick={() => startEdit(stage)}>
					  Editar
					</button>
					<button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleDelete(stage)}>
					  Excluir
					</button>
				  </td>
				</tr>
			  ))}
			</tbody>
		  </table>
		</div>
	  )}
	</>
  );
}
