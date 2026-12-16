import { useState, type FormEvent } from 'react';
import { listStages } from '../../api/championship';
import { createPhotoAlbum, deletePhotoAlbum, listPhotoAlbums, updatePhotoAlbum, type PhotoAlbumInput } from '../../api/content';
import type { PhotoAlbum } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { SeasonSelect } from '../../components/common/SeasonSelect';
import { safeExternalUrl } from '../../domain/format';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { useSeasonSelection } from '../../hooks/useSeasonSelection';

interface AlbumForm {
  title: string;
  url: string;
  stageId: string;
}

const EMPTY_FORM: AlbumForm = { title: '', url: '', stageId: '' };

export function AdminPhotosPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const data = useAsync(
	async () => (seasonId === null ? null : Promise.all([listPhotoAlbums(seasonId), listStages(seasonId)])),
	[seasonId],
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AlbumForm>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const albums = data.data?.[0] ?? [];
  const stages = data.data?.[1] ?? [];

  function reset() {
	setEditingId(null);
	setForm(EMPTY_FORM);
  }

  function startEdit(album: PhotoAlbum) {
	setEditingId(album.id);
	setForm({ title: album.title, url: album.url, stageId: album.stage_id ? String(album.stage_id) : '' });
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
	if (seasonId === null) {
	  return;
	}
	const url = safeExternalUrl(form.url);
	if (!url) {
	  setError('Informe um link válido começando com http:// ou https://.');
	  return;
	}
	const input: PhotoAlbumInput = {
	  season_id: seasonId,
	  stage_id: form.stageId ? Number(form.stageId) : null,
	  title: form.title.trim(),
	  url,
	};
	void run(async () => {
	  if (editingId === null) {
		await createPhotoAlbum(input);
	  } else {
		await updatePhotoAlbum(editingId, input);
	  }
	  reset();
	});
  }

  function handleDelete(album: PhotoAlbum) {
	if (confirmAction(`Excluir o álbum "${album.title}"?`)) {
	  void run(() => deletePhotoAlbum(album.id));
	}
  }

  return (
	<>
	  <AdminPageHeader title="Fotos" description="Links das pastas do Google Drive por temporada e etapa.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={(id) => { selection.setSeasonId(id); reset(); }} />
	  </AdminPageHeader>
	  <ErrorAlert message={error ?? selection.error ?? data.error} />
	  {!selection.loading && selection.seasons.length === 0 && <EmptyState>Crie uma temporada primeiro.</EmptyState>}

	  {season && (
		<form className="panel mb-4" onSubmit={handleSubmit}>
		  <h2 className="h6 mb-3">{editingId === null ? `Novo álbum na ${season.name}` : 'Editar álbum'}</h2>
		  <div className="row g-2">
			<div className="col-md-4">
			  <label htmlFor="album-title" className="form-label small">
				Título
			  </label>
			  <input id="album-title" className="form-control" required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
			</div>
			<div className="col-md-5">
			  <label htmlFor="album-url" className="form-label small">
				Link do Drive
			  </label>
			  <input id="album-url" type="url" className="form-control" required placeholder="https://drive.google.com/..." value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} />
			</div>
			<div className="col-md-3">
			  <label htmlFor="album-stage" className="form-label small">
				Etapa
			  </label>
			  <select id="album-stage" className="form-select" value={form.stageId} onChange={(event) => setForm({ ...form, stageId: event.target.value })}>
				<option value="">Temporada (geral)</option>
				{stages.map((stage) => (
				  <option key={stage.id} value={stage.id}>
					Etapa {stage.stage_number} - {stage.name}
				  </option>
				))}
			  </select>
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
	  )}

	  {data.loading && <LoadingState />}
	  {season && data.data && albums.length === 0 && <EmptyState>Nenhum álbum nesta temporada.</EmptyState>}
	  {albums.length > 0 && (
		<div className="table-responsive">
		  <table className="table table-dark align-middle">
			<thead>
			  <tr>
				<th scope="col">Álbum</th>
				<th scope="col">Etapa</th>
				<th scope="col" className="text-end">Ações</th>
			  </tr>
			</thead>
			<tbody>
			  {albums.map((album) => {
				const stage = stages.find((item) => item.id === album.stage_id);
				return (
				  <tr key={album.id}>
					<td>
					  <a href={safeExternalUrl(album.url) ?? undefined} target="_blank" rel="noopener noreferrer" className="link-brand">
						{album.title}
					  </a>
					</td>
					<td>{stage ? `Etapa ${stage.stage_number} - ${stage.name}` : 'Temporada (geral)'}</td>
					<td className="text-end text-nowrap">
					  <button type="button" className="btn btn-sm btn-outline-light me-2" disabled={busy} onClick={() => startEdit(album)}>
						Editar
					  </button>
					  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleDelete(album)}>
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
