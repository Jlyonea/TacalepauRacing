import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listStages } from '../api/championship';
import { listBroadcasts, listPhotoAlbums } from '../api/content';
import type { Broadcast, PhotoAlbum, Stage } from '../api/types';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { SeasonSelect } from '../components/common/SeasonSelect';
import { formatDateOnly, safeExternalUrl, youTubeThumbnailUrl } from '../domain/format';
import { useAsync } from '../hooks/useAsync';
import { useSeasonSelection } from '../hooks/useSeasonSelection';

const MEDIA_TABS = [
  { id: 'fotos', label: 'Fotos' },
  { id: 'transmissoes', label: 'Transmissões' },
] as const;

interface MediaData {
  broadcasts: Broadcast[];
  albums: PhotoAlbum[];
  stages: Stage[];
}

interface AlbumGroup {
  key: string;
  title: string;
  albums: PhotoAlbum[];
}

function groupAlbums(albums: readonly PhotoAlbum[], stages: readonly Stage[]): AlbumGroup[] {
  const groups = stages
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

export function MediaPage() {
  const selection = useSeasonSelection();
  const { seasonId } = selection;
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTab = searchParams.get('aba') === 'transmissoes' ? 'transmissoes' : 'fotos';
  const media = useAsync(async (): Promise<MediaData> => {
	const [broadcasts, albums, stages] = await Promise.all([
	  listBroadcasts(),
	  seasonId === null ? Promise.resolve([]) : listPhotoAlbums(seasonId),
	  seasonId === null ? Promise.resolve([]) : listStages(seasonId),
	]);
	return { broadcasts, albums, stages };
  }, [seasonId]);

  const broadcasts = useMemo(
	() => (media.data?.broadcasts ?? []).filter((item) => item.season_id === null || item.season_id === seasonId),
	[media.data, seasonId],
  );
  const groups = media.data ? groupAlbums(media.data.albums, media.data.stages) : [];

  return (
	<>
	  <PageHeader title="Mídia" subtitle="Fotos e transmissões do campeonato.">
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={selection.error ?? media.error} />
		{(selection.loading || media.loading) && <LoadingState />}
		<nav className="category-tabs mb-4" role="tablist" aria-label="Tipo de mídia">
		  {MEDIA_TABS.map((tab) => (
			<button
			  key={tab.id}
			  type="button"
			  role="tab"
			  aria-selected={selectedTab === tab.id}
			  className={`category-tab${selectedTab === tab.id ? ' is-active' : ''}`}
			  onClick={() => setSearchParams({ aba: tab.id })}
			>
			  {tab.label}
			</button>
		  ))}
		</nav>

		{selectedTab === 'fotos' && (
		  <>
			{!selection.loading && selection.seasons.length === 0 && <EmptyState>Nenhuma temporada cadastrada ainda.</EmptyState>}
			{media.data && groups.length === 0 && <EmptyState>Nenhum álbum publicado nesta temporada.</EmptyState>}
			{groups.map((group) => (
			  <section key={group.key} className="mb-4">
				<h2 className="h5 section-title">{group.title}</h2>
				<div className="row g-3">
				  {group.albums.map((album) => {
					const url = safeExternalUrl(album.url);
					return url ? (
					  <div key={album.id} className="col-sm-6 col-lg-4">
						<a className="album-card" href={url} target="_blank" rel="noopener noreferrer">
						  <span className="album-icon" aria-hidden="true">▣</span>
						  <span className="album-title">{album.title}</span>
						  <span className="link-brand small">Ver fotos →</span>
						</a>
					  </div>
					) : null;
				  })}
				</div>
			  </section>
			))}
		  </>
		)}

		{selectedTab === 'transmissoes' && (
		  <>
			{media.data && broadcasts.length === 0 && <EmptyState>Nenhuma transmissão publicada nesta temporada.</EmptyState>}
			<div className="media-grid">
			  {broadcasts.map((broadcast) => {
				const url = safeExternalUrl(broadcast.url);
				if (!url) {
				  return null;
				}
				const thumbnail = youTubeThumbnailUrl(url);
				const stage = media.data?.stages.find((item) => item.id === broadcast.stage_id);
				return (
				  <a key={broadcast.id} className="media-card" href={url} target="_blank" rel="noopener noreferrer">
					<div className="media-thumb">
					  {thumbnail ? <img src={thumbnail} alt="" loading="lazy" /> : <span className="media-thumb-icon" aria-hidden="true">▶</span>}
					</div>
					<div className="media-body">
					  <span className="media-title">{broadcast.title}</span>
					  <span className="media-meta">
						{[stage ? `Etapa ${stage.stage_number} - ${stage.name}` : null, formatDateOnly(broadcast.broadcast_date)]
						  .filter(Boolean)
						  .join(' · ')}
					  </span>
					  <span className="link-brand small">Assistir →</span>
					</div>
				  </a>
				);
			  })}
			</div>
		  </>
		)}
	  </div>
	</>
  );
}
