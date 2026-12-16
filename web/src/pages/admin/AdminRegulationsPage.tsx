import { useState, type ChangeEvent, type FormEvent } from 'react';
import { listSeasons } from '../../api/championship';
import { createRegulation, deleteRegulation, listRegulations, removePublicFile, uploadPublicFile } from '../../api/content';
import type { Regulation } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState, SuccessAlert } from '../../components/common/Feedback';
import { validatePdfFile } from '../../domain/files';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { publicFileUrl } from '../../lib/supabase';

export function AdminRegulationsPage() {
  const regulations = useAsync(listRegulations, []);
  const seasons = useAsync(listSeasons, []);
  const [title, setTitle] = useState('');
  const [seasonId, setSeasonId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
	const selected = event.target.files?.[0] ?? null;
	const fileError = selected ? validatePdfFile(selected) : null;
	setError(fileError);
	setFile(fileError ? null : selected);
  }

  async function handleSubmit(event: FormEvent) {
	event.preventDefault();
	if (!file) {
	  setError('Selecione o PDF do regulamento.');
	  return;
	}
	setError(null);
	setSuccess(null);
	setBusy(true);
	let uploadedPath: string | null = null;
	try {
	  uploadedPath = await uploadPublicFile('regulations', file);
	  await createRegulation({ title: title.trim(), season_id: seasonId ? Number(seasonId) : null, file_path: uploadedPath });
	  setTitle('');
	  setSeasonId('');
	  setFile(null);
	  setFileInputKey((value) => value + 1);
	  setSuccess('Regulamento publicado. A versão mais recente é a exibida no site.');
	  regulations.reload();
	} catch (reason) {
	  if (uploadedPath) {
		await removePublicFile(uploadedPath).catch(() => undefined);
	  }
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  async function handleDelete(regulation: Regulation) {
	if (!confirmAction(`Excluir "${regulation.title}"?`)) {
	  return;
	}
	setError(null);
	setBusy(true);
	try {
	  await deleteRegulation(regulation);
	  regulations.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  return (
	<>
	  <AdminPageHeader title="Regulamento" description="Envie o PDF. A versão mais recente aparece como vigente; as anteriores ficam disponíveis." />
	  <ErrorAlert message={error ?? regulations.error} />
	  <SuccessAlert message={success} />

	  <form className="panel mb-4" onSubmit={handleSubmit}>
		<div className="row g-2 align-items-end">
		  <div className="col-md-4">
			<label htmlFor="regulation-title" className="form-label small">
			  Título
			</label>
			<input id="regulation-title" className="form-control" required placeholder="Regulamento 2027" value={title} onChange={(event) => setTitle(event.target.value)} />
		  </div>
		  <div className="col-md-3">
			<label htmlFor="regulation-season" className="form-label small">
			  Temporada
			</label>
			<select id="regulation-season" className="form-select" value={seasonId} onChange={(event) => setSeasonId(event.target.value)}>
			  <option value="">Geral</option>
			  {seasons.data?.map((season) => (
				<option key={season.id} value={season.id}>
				  {season.name}
				</option>
			  ))}
			</select>
		  </div>
		  <div className="col-md-3">
			<label htmlFor="regulation-file" className="form-label small">
			  PDF (até 20 MB)
			</label>
			<input key={fileInputKey} id="regulation-file" type="file" accept="application/pdf,.pdf" className="form-control" onChange={handleFile} />
		  </div>
		  <div className="col-md-2">
			<button type="submit" className="btn btn-brand w-100" disabled={busy}>
			  {busy ? 'Enviando...' : 'Publicar'}
			</button>
		  </div>
		</div>
	  </form>

	  {regulations.loading && <LoadingState />}
	  {regulations.data && regulations.data.length === 0 && <EmptyState>Nenhum regulamento publicado.</EmptyState>}
	  {regulations.data && regulations.data.length > 0 && (
		<ul className="list-group">
		  {regulations.data.map((regulation, index) => (
			<li key={regulation.id} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2">
			  <span>
				<a href={publicFileUrl(regulation.file_path) ?? undefined} target="_blank" rel="noopener noreferrer" className="link-brand">
				  {regulation.title}
				</a>
				{index === 0 && <span className="badge text-bg-brand ms-2">Vigente</span>}
				<span className="small text-secondary ms-2">{new Date(regulation.created_at).toLocaleDateString('pt-BR')}</span>
			  </span>
			  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => void handleDelete(regulation)}>
				Excluir
			  </button>
			</li>
		  ))}
		</ul>
	  )}
	</>
  );
}
