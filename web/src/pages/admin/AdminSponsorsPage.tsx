import { useState, type ChangeEvent, type FormEvent } from 'react';
import { createSponsor, deleteSponsor, listSponsors, removePublicFile, updateSponsor, uploadPublicFile, type SponsorInput } from '../../api/content';
import type { Sponsor } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { validateImageFile } from '../../domain/files';
import { safeExternalUrl } from '../../domain/format';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { publicFileUrl } from '../../lib/supabase';

interface SponsorForm {
  name: string;
  websiteUrl: string;
  description: string;
  sortOrder: string;
  showOnHome: boolean;
}

const EMPTY_FORM: SponsorForm = { name: '', websiteUrl: '', description: '', sortOrder: '0', showOnHome: true };

export function AdminSponsorsPage() {
  const sponsors = useAsync(() => listSponsors(), []);
  const [editing, setEditing] = useState<Sponsor | null>(null);
  const [form, setForm] = useState<SponsorForm>(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function update<K extends keyof SponsorForm>(key: K, value: SponsorForm[K]) {
	setForm((current) => ({ ...current, [key]: value }));
  }

  function reset() {
	setEditing(null);
	setForm(EMPTY_FORM);
	setLogoFile(null);
	setFileInputKey((value) => value + 1);
  }

  function startEdit(sponsor: Sponsor) {
	setEditing(sponsor);
	setForm({
	  name: sponsor.name,
	  websiteUrl: sponsor.website_url ?? '',
	  description: sponsor.description,
	  sortOrder: String(sponsor.sort_order),
	  showOnHome: sponsor.show_on_home,
	});
	setLogoFile(null);
	setFileInputKey((value) => value + 1);
  }

  function handleLogo(event: ChangeEvent<HTMLInputElement>) {
	const file = event.target.files?.[0] ?? null;
	const fileError = file ? validateImageFile(file) : null;
	setError(fileError);
	setLogoFile(fileError ? null : file);
  }

  async function run(action: () => Promise<void>) {
	setError(null);
	setBusy(true);
	try {
	  await action();
	  sponsors.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  function handleSubmit(event: FormEvent) {
	event.preventDefault();
	const website = form.websiteUrl.trim();
	if (website && !safeExternalUrl(website)) {
	  setError('Informe um site válido começando com http:// ou https://.');
	  return;
	}
	void run(async () => {
	  let logoPath = editing?.logo_path ?? null;
	  if (logoFile) {
		logoPath = await uploadPublicFile('sponsors', logoFile);
	  }
	  const input: SponsorInput = {
		name: form.name.trim(),
		website_url: website || null,
		description: form.description.trim(),
		sort_order: Number.parseInt(form.sortOrder, 10) || 0,
		show_on_home: form.showOnHome,
		logo_path: logoPath,
	  };
	  if (editing) {
		await updateSponsor(editing.id, input);
		if (logoFile && editing.logo_path) {
		  await removePublicFile(editing.logo_path).catch(() => undefined);
		}
	  } else {
		await createSponsor(input);
	  }
	  reset();
	});
  }

  function handleDelete(sponsor: Sponsor) {
	if (confirmAction(`Excluir o patrocinador ${sponsor.name}?`)) {
	  void run(async () => {
		await deleteSponsor(sponsor.id);
		await removePublicFile(sponsor.logo_path).catch(() => undefined);
	  });
	}
  }

  return (
	<>
	  <AdminPageHeader title="Patrocinadores" description="Logos exibidos na home e na página de patrocinadores." />
	  <ErrorAlert message={error ?? sponsors.error} />

	  <form className="panel mb-4" onSubmit={handleSubmit}>
		<h2 className="h6 mb-3">{editing ? `Editar ${editing.name}` : 'Novo patrocinador'}</h2>
		<div className="row g-2">
		  <div className="col-md-6">
			<label htmlFor="sponsor-name" className="form-label small">
			  Nome
			</label>
			<input id="sponsor-name" className="form-control" required value={form.name} onChange={(event) => update('name', event.target.value)} />
		  </div>
		  <div className="col-md-6">
			<label htmlFor="sponsor-site" className="form-label small">
			  Site ou Instagram (opcional)
			</label>
			<input id="sponsor-site" type="url" className="form-control" placeholder="https://" value={form.websiteUrl} onChange={(event) => update('websiteUrl', event.target.value)} />
		  </div>
		  <div className="col-12">
			<label htmlFor="sponsor-description" className="form-label small">
			  Descrição (opcional)
			</label>
			<textarea id="sponsor-description" className="form-control" rows={2} value={form.description} onChange={(event) => update('description', event.target.value)} />
		  </div>
		  <div className="col-md-6">
			<label htmlFor="sponsor-logo" className="form-label small">
			  Logo {editing?.logo_path ? '(deixe vazio para manter)' : ''}
			</label>
			<input key={fileInputKey} id="sponsor-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="form-control" onChange={handleLogo} />
		  </div>
		  <div className="col-md-3">
			<label htmlFor="sponsor-order" className="form-label small">
			  Ordem
			</label>
			<input id="sponsor-order" type="number" className="form-control" value={form.sortOrder} onChange={(event) => update('sortOrder', event.target.value)} />
		  </div>
		  <div className="col-md-3 d-flex align-items-end">
			<div className="form-check mb-2">
			  <input id="sponsor-home" type="checkbox" className="form-check-input" checked={form.showOnHome} onChange={(event) => update('showOnHome', event.target.checked)} />
			  <label htmlFor="sponsor-home" className="form-check-label">
				Mostrar na home
			  </label>
			</div>
		  </div>
		</div>
		<div className="d-flex gap-2 mt-3">
		  <button type="submit" className="btn btn-brand" disabled={busy}>
			{editing ? 'Salvar alterações' : 'Adicionar'}
		  </button>
		  {editing && (
			<button type="button" className="btn btn-outline-light" onClick={reset}>
			  Cancelar
			</button>
		  )}
		</div>
	  </form>

	  {sponsors.loading && <LoadingState />}
	  {sponsors.data && sponsors.data.length === 0 && <EmptyState>Nenhum patrocinador cadastrado.</EmptyState>}
	  <div className="row g-3">
		{sponsors.data?.map((sponsor) => {
		  const logo = publicFileUrl(sponsor.logo_path);
		  return (
			<div key={sponsor.id} className="col-sm-6 col-xl-4">
			  <div className="panel h-100 d-flex flex-column gap-2">
				<div className="sponsor-logo is-admin">{logo ? <img src={logo} alt={sponsor.name} /> : <span className="sponsor-logo-fallback">{sponsor.name}</span>}</div>
				<strong>{sponsor.name}</strong>
				<span className="small text-secondary">
				  Ordem {sponsor.sort_order} · {sponsor.show_on_home ? 'na home' : 'fora da home'}
				</span>
				<div className="mt-auto d-flex gap-2">
				  <button type="button" className="btn btn-sm btn-outline-light" disabled={busy} onClick={() => startEdit(sponsor)}>
					Editar
				  </button>
				  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleDelete(sponsor)}>
					Excluir
				  </button>
				</div>
			  </div>
			</div>
		  );
		})}
	  </div>
	</>
  );
}
