import { Link } from 'react-router-dom';
import { listSeasonIdsWithPointsTable, listSeasons } from '../../api/championship';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { MissingPointsTableWarning } from '../../components/admin/MissingPointsTableWarning';
import { ErrorAlert, LoadingState } from '../../components/common/Feedback';
import { ADMIN_NAV } from '../../components/layout/navigation';
import { useAsync } from '../../hooks/useAsync';

async function loadDashboard() {
  const [seasons, withPoints] = await Promise.all([listSeasons(), listSeasonIdsWithPointsTable()]);
  return { seasons, withPoints };
}

export function AdminDashboardPage() {
  const { data, error, loading } = useAsync(loadDashboard, []);
  const current = data?.seasons.find((season) => season.is_current) ?? null;
  const missingPoints = data?.seasons.filter((season) => !data.withPoints.has(season.id)) ?? [];

  return (
	<>
	  <AdminPageHeader title="Painel" description="Gerencie o campeonato e o conteúdo do site." />
	  <ErrorAlert message={error} />
	  {loading && <LoadingState />}
	  {data && data.seasons.length === 0 && (
		<div className="alert alert-info">
		  Nenhuma temporada cadastrada. <Link to="/admin/temporadas">Crie a primeira temporada</Link>.
		</div>
	  )}
	  {data && data.seasons.length > 0 && !current && (
		<div className="alert alert-warning">
		  Nenhuma temporada marcada como atual. <Link to="/admin/temporadas">Defina a temporada atual</Link>.
		</div>
	  )}
	  {missingPoints.map((season) => (
		<MissingPointsTableWarning key={season.id} seasonName={season.name} />
	  ))}
	  <div className="row g-3">
		{ADMIN_NAV.filter((item) => item.to !== '/admin').map((item) => (
		  <div key={item.to} className="col-sm-6 col-xl-4">
			<Link to={item.to} className="shortcut-card">
			  <span className="shortcut-title">{item.label}</span>
			  <span className="shortcut-text">{item.description}</span>
			</Link>
		  </div>
		))}
	  </div>
	</>
  );
}
