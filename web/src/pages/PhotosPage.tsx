import { listStages } from '../api/championship';
import { listPhotoAlbums } from '../api/content';
import type { PhotoAlbum, Stage } from '../api/types';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { SeasonSelect } from '../components/common/SeasonSelect';
import { safeExternalUrl } from '../domain/format';
import { useAsync } from '../hooks/useAsync';
import { useSeasonSelection } from '../hooks/useSeasonSelection';

interface AlbumGroup {
  key: string;
  title: string;
  albums: PhotoAlbum[];
}

function groupAlbums(albums: readonly PhotoAlbum[], stages: readonly Stage[]): AlbumGroup[] {
  const groups: AlbumGroup[] = stages
	.map((stage) => ({
	  key: `stage-${stage.id}`,
	  title: `Etapa ${stage.stage_number} - ${stage.name}`,
	  albums: albums.filter((album) => album.stage_id === stage.id),
	}))
	.filter((group) => group.albums.length > 0);

  const general = albums.filter((album) => album.stage_id === null || !stages.some((stage) => stage.id === album.stage_id));
  if (general.length > 0) {
	groups.push({ key: 'general', title: 'Temporada', albums: general });
  }
  return groups;
}

export function PhotosPage() {
  const selection = useSeasonSelection();
  const { seasonId } = selection;
  const data = useAsync(
	async () => (seasonId === null ? null : Promise.all([listPhotoAlbums(seasonId), listStages(seasonId)])),
	[seasonId],
  );
  const groups = data.data ? groupAlbums(data.data[0], data.data[1]) : [];

  return (
	<>
	  <PageHeader title="Fotos" subtitle="Álbuns de cada temporada e etapa no Google Drive.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={selection.error ?? data.error} />
		{(selection.loading || data.loading) && <LoadingState />}
		{!selection.loading && selection.seasons.length === 0 && <EmptyState>Nenhuma temporada cadastrada ainda.</EmptyState>}
		{data.data && groups.length === 0 && <EmptyState>Nenhum álbum publicado nesta temporada.</EmptyState>}
		{groups.map((group) => (
		  <section key={group.key} className="mb-4">
			<h2 className="h5 section-title">{group.title}</h2>
			<div className="row g-3">
			  {group.albums.map((album) => {
				const url = safeExternalUrl(album.url);
				return (
				  url && (
					<div key={album.id} className="col-sm-6 col-lg-4">
					  <a className="album-card" href={url} target="_blank" rel="noopener noreferrer">
						<span className="album-icon" aria-hidden="true">
						  ▣
						</span>
						<span className="album-title">{album.title}</span>
						<span className="link-brand small">Abrir no Drive →</span>
					  </a>
					</div>
				  )
				);
			  })}
			</div>
		  </section>
		))}
	  </div>
	</>
  );
}
