import { useMemo, useState, type FormEvent } from 'react';
import {
  createDriver,
  createSeasonEntry,
  deleteDriver,
  deleteSeasonEntry,
  listCategories,
  listDrivers,
  listSeasonEntries,
  updateDriver,
  updateSeasonEntry,
} from '../../api/championship';
import { driverDisplayName } from '../../api/standingsData';
import type { Driver, SeasonEntry } from '../../api/types';
import { AdminPageHeader, confirmAction } from '../../components/admin/AdminPageHeader';
import { EmptyState, ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { SeasonSelect } from '../../components/common/SeasonSelect';
import { errorMessage, useAsync } from '../../hooks/useAsync';
import { useSeasonSelection } from '../../hooks/useSeasonSelection';

const NEW_DRIVER = 'new';

function parseKartNumber(value: string): number | null {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function AdminDriversPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const categories = useAsync(listCategories, []);
  const drivers = useAsync(listDrivers, []);
  const entries = useAsync(async () => (seasonId === null ? [] : listSeasonEntries(seasonId)), [seasonId]);

  const [categoryId, setCategoryId] = useState<string>('');
  const [driverChoice, setDriverChoice] = useState<string>(NEW_DRIVER);
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [kartNumber, setKartNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const enrolledDriverIds = useMemo(() => new Set((entries.data ?? []).map((entry) => entry.driver_id)), [entries.data]);
  const availableDrivers = (drivers.data ?? []).filter((driver) => !enrolledDriverIds.has(driver.id));

  async function run(action: () => Promise<void>) {
	setError(null);
	setBusy(true);
	try {
	  await action();
	  entries.reload();
	  drivers.reload();
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setBusy(false);
	}
  }

  function handleAdd(event: FormEvent) {
	event.preventDefault();
	if (seasonId === null) {
	  return;
	}
	const selectedCategory = Number(categoryId || categories.data?.[0]?.id);
	void run(async () => {
	  let driverId: number;
	  if (driverChoice === NEW_DRIVER) {
		if (!fullName.trim()) {
		  throw new Error('Informe o nome do piloto.');
		}
		const driver = await createDriver({ full_name: fullName.trim(), nickname: nickname.trim() || null });
		driverId = driver.id;
	  } else {
		driverId = Number(driverChoice);
	  }
	  await createSeasonEntry({ season_id: seasonId, category_id: selectedCategory, driver_id: driverId, kart_number: parseKartNumber(kartNumber) });
	  setFullName('');
	  setNickname('');
	  setKartNumber('');
	  setDriverChoice(NEW_DRIVER);
	});
  }

  function handleEditDriver(driver: Driver) {
	const name = window.prompt('Nome do piloto', driver.full_name);
	if (name === null || !name.trim()) {
	  return;
	}
	const nick = window.prompt('Apelido (opcional)', driver.nickname ?? '');
	void run(() => updateDriver(driver.id, { full_name: name.trim(), nickname: nick?.trim() || null }));
  }

  function handleRemoveEntry(entry: SeasonEntry) {
	if (confirmAction(`Remover ${entry.driver.full_name} da ${season?.name}? Os resultados dele nesta temporada também serão removidos.`)) {
	  void run(() => deleteSeasonEntry(entry.id));
	}
  }

  function handleDeleteDriver(driver: Driver) {
	if (confirmAction(`Excluir ${driver.full_name} de todas as temporadas? Todos os resultados dele serão removidos.`)) {
	  void run(() => deleteDriver(driver.id));
	}
  }

  function handleKartNumber(entry: SeasonEntry, value: string) {
	void run(() => updateSeasonEntry(entry.id, { kart_number: parseKartNumber(value) }));
  }

  function handleCategoryChange(entry: SeasonEntry, value: string) {
	void run(() => updateSeasonEntry(entry.id, { category_id: Number(value) }));
  }

  const loading = selection.loading || categories.loading || entries.loading;

  return (
	<>
	  <AdminPageHeader title="Pilotos" description="Cadastre os pilotos de cada categoria na temporada.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </AdminPageHeader>
	  <ErrorAlert message={error ?? selection.error ?? categories.error ?? entries.error ?? drivers.error} />
	  {!selection.loading && selection.seasons.length === 0 && <EmptyState>Crie uma temporada primeiro.</EmptyState>}

	  {season && categories.data && (
		<form className="panel mb-4" onSubmit={handleAdd}>
		  <h2 className="h6 mb-3">Inscrever piloto na {season.name}</h2>
		  <div className="row g-2 align-items-end">
			<div className="col-md-3">
			  <label htmlFor="entry-category" className="form-label small">
				Categoria
			  </label>
			  <select id="entry-category" className="form-select" value={categoryId || String(categories.data[0]?.id ?? '')} onChange={(event) => setCategoryId(event.target.value)}>
				{categories.data.map((category) => (
				  <option key={category.id} value={category.id}>
					{category.name}
				  </option>
				))}
			  </select>
			</div>
			<div className="col-md-4">
			  <label htmlFor="entry-driver" className="form-label small">
				Piloto
			  </label>
			  <select id="entry-driver" className="form-select" value={driverChoice} onChange={(event) => setDriverChoice(event.target.value)}>
				<option value={NEW_DRIVER}>+ Novo piloto</option>
				{availableDrivers.map((driver) => (
				  <option key={driver.id} value={driver.id}>
					{driver.full_name}
					{driver.nickname ? ` "${driver.nickname}"` : ''}
				  </option>
				))}
			  </select>
			</div>
			<div className="col-md-2">
			  <label htmlFor="entry-number" className="form-label small">
				Nº do kart
			  </label>
			  <input id="entry-number" type="number" min={0} className="form-control" value={kartNumber} onChange={(event) => setKartNumber(event.target.value)} />
			</div>
			<div className="col-md-3">
			  <button type="submit" className="btn btn-brand w-100" disabled={busy}>
				Inscrever
			  </button>
			</div>
			{driverChoice === NEW_DRIVER && (
			  <>
				<div className="col-md-6">
				  <label htmlFor="driver-name" className="form-label small">
					Nome do novo piloto
				  </label>
				  <input id="driver-name" className="form-control" required value={fullName} onChange={(event) => setFullName(event.target.value)} />
				</div>
				<div className="col-md-6">
				  <label htmlFor="driver-nickname" className="form-label small">
					Apelido (opcional)
				  </label>
				  <input id="driver-nickname" className="form-control" value={nickname} onChange={(event) => setNickname(event.target.value)} />
				</div>
			  </>
			)}
		  </div>
		</form>
	  )}

	  {loading && <LoadingState />}
	  {season &&
		categories.data?.map((category) => {
		  const categoryEntries = (entries.data ?? [])
			.filter((entry) => entry.category_id === category.id)
			.sort((a, b) => a.driver.full_name.localeCompare(b.driver.full_name, 'pt-BR'));
		  return (
			<section key={category.id} className="panel mb-3">
			  <h2 className="h6 mb-3">
				{category.name} <span className="text-secondary small">({categoryEntries.length})</span>
			  </h2>
			  {categoryEntries.length === 0 ? (
				<p className="text-secondary small mb-0">Nenhum piloto nesta categoria.</p>
			  ) : (
				<div className="table-responsive">
				  <table className="table table-dark table-sm align-middle mb-0">
					<thead>
					  <tr>
						<th scope="col">Piloto</th>
						<th scope="col" className="text-center">Nº</th>
						<th scope="col">Categoria</th>
						<th scope="col" className="text-end">Ações</th>
					  </tr>
					</thead>
					<tbody>
					  {categoryEntries.map((entry) => (
						<tr key={entry.id}>
						  <td>{driverDisplayName(entry)}</td>
						  <td className="text-center">
							<input
							  type="number"
							  min={0}
							  className="form-control form-control-sm input-narrow mx-auto"
							  aria-label={`Número do kart de ${entry.driver.full_name}`}
							  defaultValue={entry.kart_number ?? ''}
							  onBlur={(event) => {
								if (parseKartNumber(event.target.value) !== entry.kart_number) {
								  handleKartNumber(entry, event.target.value);
								}
							  }}
							/>
						  </td>
						  <td>
							<select
							  className="form-select form-select-sm"
							  aria-label={`Categoria de ${entry.driver.full_name}`}
							  value={entry.category_id}
							  disabled={busy}
							  onChange={(event) => handleCategoryChange(entry, event.target.value)}
							>
							  {categories.data?.map((item) => (
								<option key={item.id} value={item.id}>
								  {item.name}
								</option>
							  ))}
							</select>
						  </td>
						  <td className="text-end text-nowrap">
							<button type="button" className="btn btn-sm btn-outline-light me-2" disabled={busy} onClick={() => handleEditDriver(entry.driver)}>
							  Editar
							</button>
							<button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => handleRemoveEntry(entry)}>
							  Remover
							</button>
						  </td>
						</tr>
					  ))}
					</tbody>
				  </table>
				</div>
			  )}
			</section>
		  );
		})}

	  {drivers.data && drivers.data.length > 0 && (
		<details className="panel mt-4">
		  <summary className="fw-semibold">Todos os pilotos cadastrados ({drivers.data.length})</summary>
		  <ul className="list-unstyled mt-3 mb-0">
			{drivers.data.map((driver) => (
			  <li key={driver.id} className="d-flex justify-content-between align-items-center py-1 border-bottom border-secondary-subtle">
				<span>
				  {driver.full_name}
				  {driver.nickname && <span className="text-secondary"> "{driver.nickname}"</span>}
				</span>
				<span className="text-nowrap">
				  <button type="button" className="btn btn-sm btn-link link-light" disabled={busy} onClick={() => handleEditDriver(driver)}>
					Editar
				  </button>
				  <button type="button" className="btn btn-sm btn-link link-danger" disabled={busy} onClick={() => handleDeleteDriver(driver)}>
					Excluir
				  </button>
				</span>
			  </li>
			))}
		  </ul>
		</details>
	  )}
	</>
  );
}
