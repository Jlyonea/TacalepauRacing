import { useState, type FormEvent } from 'react';
import { listSeasons, listStages } from '../../api/championship';
import { createBroadcast, deleteBroadcast, listBroadcasts, updateBroadcast, type BroadcastInput } from '../../api/content';
import type { Broadcast } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { formatDateOnly, safeExternalUrl } from '../../domain/format';
import { errorMessage, useAsync } from '../../hooks/useAsync';

interface BroadcastForm {
  title: string;
  url: string;
  seasonId: string;
  stageId: string;
  date: string;
}

const EMPTY_FORM: BroadcastForm = { title: '', url: '', seasonId: '', stageId: '', date: '' };

async function loadAll() {
  const [broadcasts, seasons] = await Promise.all([listBroadcasts(), listSeasons()]);
  const stages = (await Promise.all(seasons.map((season) => listStages(season.id)))).flat();
  return { broadcasts, seasons, stages };
}

export function AdminBroadcastsPage() {
  const data = useAsync(loadAll, []);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BroadcastForm>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const seasonStages = (data.data?.stages ?? []).filter((stage) => String(stage.season_id) === form.seasonId);

  function update<K extends keyof BroadcastForm>(key: K, value: BroadcastForm[K]) {
	setForm((current) => ({ ...current, [key]: value, ...(key === 'seasonId' ? { stageId: '' } : {}) }));
  }

  function reset() {
	setEditingId(null);
	setForm(EMPTY_FORM);
  }

  function startEdit(broadcast: Broadcast) {
	setEditingId(broadcast.id);
	setForm({
	  title: broadcast.title,
	  url: broadcast.url,
	  seasonId: broadcast.season_id ? String(broadcast.season_id) : '',
	  stageId: broadcast.stage_id ? String(broadcast.stage_id) : '',
	  date: broadcast.broadcast_date ?? '',
	});
  }

  async function run(action: () => Promise<void>) {
	setError(null);
	setBusy(true);
	try {
	  await action();
	  data.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  function handleSubmit(event: FormEvent) {
	event.preventDefault();
	const url = safeExternalUrl(form.url);
	if (!url) {
	  setError('Informe um link válido começando com http:// ou https://.');
	  return;
	}
	const input: BroadcastInput = {
	  title: form.title.trim(),
	  url,
	  season_id: form.seasonId ? Number(form.seasonId) : null,
	  stage_id: form.stageId ? Number(form.stageId) : null,
	  broadcast_date: form.date || null,
	};
	void run(async () => {
	  if (editingId === null) {
		await createBroadcast(input);
	  } else {
		await updateBroadcast(editingId, input);
	  }
	  reset();
	});
  }

  function handleDelete(broadcast: Broadcast) {
	if (confirmAction(`Excluir a transmissão "${broadcast.title}"?`)) {
	  void run(() => deleteBroadcast(broadcast.id));
	}
  }

  return (
	<>
	  <AdminPageHeader title="Transmissões" description="Links das transmissões (YouTube, Twitch, Instagram...)." />
	  <ErrorAlert message={error ?? data.error} />

	  <form className="panel mb-4" onSubmit={handleSubmit}>
		<h2 className="h6 mb-3">{editingId === null ? 'Nova transmissão' : 'Editar transmissão'}</h2>
		<div className="row g-2">
		  <div className="col-md-6">
			<label htmlFor="broadcast-title" className="form-label small">
			  Título
			</label>
			<input id="broadcast-title" className="form-control" required value={form.title} onChange={(event) => update('title', event.target.value)} />
		  </div>
		  <div className="col-md-6">
			<label htmlFor="broadcast-url" className="form-label small">
			  Link
			</label>
			<input id="broadcast-url" type="url" className="form-control" required placeholder="https://" value={form.url} onChange={(event) => update('url', event.target.value)} />
		  </div>
		  <div className="col-md-4">
			<label htmlFor="broadcast-season" className="form-label small">
			  Temporada
			</label>
			<select id="broadcast-season" className="form-select" value={form.seasonId} onChange={(event) => update('seasonId', event.target.value)}>
			  <option value="">Sem temporada</option>
			  {data.data?.seasons.map((season) => (
				<option key={season.id} value={season.id}>
				  {season.name}
				</option>
			  ))}
			</select>
		  </div>
		  <div className="col-md-4">
			<label htmlFor="broadcast-stage" className="form-label small">
			  Etapa
			</label>
			<select id="broadcast-stage" className="form-select" value={form.stageId} disabled={!form.seasonId} onChange={(event) => update('stageId', event.target.value)}>
			  <option value="">Sem etapa</option>
			  {seasonStages.map((stage) => (
				<option key={stage.id} value={stage.id}>
				  Etapa {stage.stage_number} - {stage.name}
				</option>
			  ))}
			</select>
		  </div>
		  <div className="col-md-4">
			<label htmlFor="broadcast-date" className="form-label small">
			  Data
			</label>
			<input id="broadcast-date" type="date" className="form-control" value={form.date} onChange={(event) => update('date', event.target.value)} />
		  </div>
		</div>
		<div className="d-flex gap-2 mt-3">
		  <button type="submit" className="btn btn-brand" disabled={busy}>
			{editingId === null ? 'Adicionar' : 'Salvar alterações'}
		  </button>
		  {editingId !== null && (
			<button type="button" className="btn btn-outline-light" onClick={reset}>
			  Cancelar
			</button>
		  )}
		</div>
	  </form>

	  {data.loading && <LoadingState />}
	  {data.data && data.data.broadcasts.length === 0 && <EmptyState>Nenhuma transmissão cadastrada.</EmptyState>}
	  {data.data && data.data.broadcasts.length > 0 && (
		<div className="table-responsive">
		  <table className="table table-dark align-middle">
			<thead>
			  <tr>
				<th scope="col">Título</th>
				<th scope="col">Temporada / etapa</th>
				<th scope="col">Data</th>
				<th scope="col" className="text-end">Ações</th>
			  </tr>
			</thead>
			<tbody>
			  {data.data.broadcasts.map((broadcast) => {
				const season = data.data?.seasons.find((item) => item.id === broadcast.season_id);
				const stage = data.data?.stages.find((item) => item.id === broadcast.stage_id);
				return (
				  <tr key={broadcast.id}>
					<td>
					  <a href={safeExternalUrl(broadcast.url) ?? undefined} target="_blank" rel="noopener noreferrer" className="link-brand">
						{broadcast.title}
					  </a>
					</td>
					<td>{[season?.name, stage ? `Etapa ${stage.stage_number}` : null].filter(Boolean).join(' · ') || '-'}</td>
					<td>{formatDateOnly(broadcast.broadcast_date) || '-'}</td>
					<td className="text-end text-nowrap">
					  <button type="button" className="btn btn-sm btn-outline-light me-2" disabled={busy} onClick={() => startEdit(broadcast)}>
						Editar
					  </button>
					  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleDelete(broadcast)}>
						Excluir
					  </button>
					</td>
				  </tr>
				);
			  })}
			</tbody>
		  </table>
		</div>
	  )}
	</>
  );
}
