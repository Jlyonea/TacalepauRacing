import { listSponsors } from '../api/content';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { SponsorCard } from '../components/content/SponsorCard';
import { useAsync } from '../hooks/useAsync';

export function SponsorsPage() {
  const { data, error, loading } = useAsync(() => listSponsors(), []);
  return (
	<>
	  <PageHeader title="Patrocinadores" subtitle="Empresas que aceleram junto com o Tacalepau Racing." />
	  <div className="container py-5">
		<ErrorAlert message={error} />
		{loading && <LoadingState />}
		{data && data.length === 0 && <EmptyState>Nenhum patrocinador cadastrado ainda.</EmptyState>}
		{data && data.length > 0 && (
		  <div className="sponsor-grid is-large">
			{data.map((sponsor) => (
			  <SponsorCard key={sponsor.id} sponsor={sponsor} showDescription />
			))}
		  </div>
		)}
	  </div>
	</>
  );
}
