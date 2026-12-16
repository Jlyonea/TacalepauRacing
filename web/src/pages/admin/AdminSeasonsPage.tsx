import { useState, type FormEvent } from 'react';
import { createSeason, deleteSeason, listSeasons, setCurrentSeason, updateSeason } from '../../api/championship';
import type { Season } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { DISCARD_RULE_TEXT } from '../../domain/standings';
import { errorMessage, useAsync } from '../../hooks/useAsync';

export function AdminSeasonsPage() {
  const seasons = useAsync(listSeasons, []);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
	setError(null);
	setBusy(true);
	try {
	  await action();
	  seasons.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  function handleCreate(event: FormEvent) {
	event.preventDefault();
	const parsedYear = Number.parseInt(year, 10);
	void run(async () => {
	  await createSeason({ year: parsedYear, name: name.trim() || `Temporada ${parsedYear}` });
	  setName('');
	});
  }

  function handleRename(season: Season) {
	const next = window.prompt('Nome da temporada', season.name);
	if (next && next.trim() && next.trim() !== season.name) {
	  void run(() => updateSeason(season.id, { name: next.trim() }));
	}
  }

  function handleDelete(season: Season) {
	if (confirmAction(`Excluir a ${season.name}? Etapas, pilotos inscritos, resultados e álbuns da temporada também serão excluídos.`)) {
	  void run(() => deleteSeason(season.id));
	}
  }

  return (
	<>
	  <AdminPageHeader title="Temporadas" description="Crie temporadas, defina a atual e configure o descarte." />
	  <ErrorAlert message={error ?? seasons.error} />

	  <form className="panel mb-4" onSubmit={handleCreate}>
		<h2 className="h6 mb-3">Nova temporada</h2>
		<div className="row g-2 align-items-end">
		  <div className="col-sm-3">
			<label htmlFor="season-year" className="form-label small">
			  Ano
			</label>
			<input id="season-year" type="number" min={2000} max={2100} required className="form-control" value={year} onChange={(event) => setYear(event.target.value)} />
		  </div>
		  <div className="col-sm-6">
			<label htmlFor="season-name" className="form-label small">
			  Nome (opcional)
			</label>
			<input id="season-name" className="form-control" placeholder={`Temporada ${year}`} value={name} onChange={(event) => setName(event.target.value)} />
		  </div>
		  <div className="col-sm-3">
			<button type="submit" className="btn btn-brand w-100" disabled={busy}>
			  Criar
			</button>
		  </div>
		</div>
	  </form>

	  {seasons.loading && <LoadingState />}
	  {seasons.data && seasons.data.length === 0 && <EmptyState>Nenhuma temporada cadastrada.</EmptyState>}
	  {seasons.data && seasons.data.length > 0 && (
		<div className="table-responsive">
		  <table className="table table-dark align-middle">
			<thead>
			  <tr>
				<th scope="col">Temporada</th>
				<th scope="col" className="text-center">Atual</th>
				<th scope="col" className="text-center">
				  <span className="d-inline-flex align-items-center gap-1">
					Descarte <InfoTooltip text={DISCARD_RULE_TEXT} label="Como funciona o descarte" />
				  </span>
				</th>
				<th scope="col" className="text-end">Ações</th>
			  </tr>
			</thead>
			<tbody>
			  {seasons.data.map((season) => (
				<tr key={season.id}>
				  <td>
					<strong>{season.name}</strong>
					<span className="text-secondary small ms-2">{season.year}</span>
				  </td>
				  <td className="text-center">
					{season.is_current ? (
					  <span className="badge text-bg-brand">Atual</span>
					) : (
					  <button type="button" className="btn btn-sm btn-outline-light" disabled={busy} onClick={() => void run(() => setCurrentSeason(season.id))}>
						Definir como atual
					  </button>
					)}
				  </td>
				  <td className="text-center">
					<div className="form-check form-switch d-inline-block mb-0">
					  <input
						className="form-check-input"
						type="checkbox"
						role="switch"
						aria-label={`Descarte na ${season.name}`}
						checked={season.discard_enabled}
						disabled={busy}
						onChange={(event) => void run(() => updateSeason(season.id, { discard_enabled: event.target.checked }))}
					  />
					</div>
				  </td>
				  <td className="text-end text-nowrap">
					<button type="button" className="btn btn-sm btn-outline-light me-2" disabled={busy} onClick={() => handleRename(season)}>
					  Renomear
					</button>
					<button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleDelete(season)}>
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
