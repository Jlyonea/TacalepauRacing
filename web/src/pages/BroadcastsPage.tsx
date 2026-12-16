import { useMemo, useState } from 'react';
import { listSeasons, listStages } from '../api/championship';
import { listBroadcasts } from '../api/content';
import type { Broadcast, Season, Stage } from '../api/types';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { formatDateOnly, safeExternalUrl, youTubeThumbnailUrl } from '../domain/format';
import { useAsync } from '../hooks/useAsync';

const ALL = 'all';

async function loadBroadcasts() {
  const [broadcasts, seasons] = await Promise.all([listBroadcasts(), listSeasons()]);
  const stageLists = await Promise.all(seasons.map((season) => listStages(season.id)));
  return { broadcasts, seasons, stages: stageLists.flat() };
}

function BroadcastCard({ broadcast, season, stage }: { broadcast: Broadcast; season?: Season; stage?: Stage }) {
  const url = safeExternalUrl(broadcast.url);
  const thumbnail = url ? youTubeThumbnailUrl(url) : null;
  if (!url) {
	return null;
  }
  return (
	<a className="media-card" href={url} target="_blank" rel="noopener noreferrer">
	  <div className="media-thumb">
		{thumbnail ? <img src={thumbnail} alt="" loading="lazy" /> : <span className="media-thumb-icon" aria-hidden="true">▶</span>}
	  </div>
	  <div className="media-body">
		<span className="media-title">{broadcast.title}</span>
		<span className="media-meta">
		  {[season?.name, stage ? `Etapa ${stage.stage_number} - ${stage.name}` : null, formatDateOnly(broadcast.broadcast_date)]
			.filter(Boolean)
			.join(' · ')}
		</span>
		<span className="link-brand small">Assistir →</span>
	  </div>
	</a>
  );
}

export function BroadcastsPage() {
  const { data, error, loading } = useAsync(loadBroadcasts, []);
  const [seasonFilter, setSeasonFilter] = useState<string>(ALL);

  const visible = useMemo(
	() => (data?.broadcasts ?? []).filter((item) => seasonFilter === ALL || String(item.season_id) === seasonFilter),
	[data, seasonFilter],
  );

  return (
	<>
	  <PageHeader title="Transmissões" subtitle="Reveja as etapas que já aconteceram.">
		{data && data.seasons.length > 0 && (
		  <select className="form-select" aria-label="Temporada" value={seasonFilter} onChange={(event) => setSeasonFilter(event.target.value)}>
			<option value={ALL}>Todas as temporadas</option>
			{data.seasons.map((season) => (
			  <option key={season.id} value={season.id}>
				{season.name}
			  </option>
			))}
		  </select>
		)}
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={error} />
		{loading && <LoadingState />}
		{data && visible.length === 0 && <EmptyState>Nenhuma transmissão publicada ainda.</EmptyState>}
		<div className="media-grid">
		  {visible.map((broadcast) => (
			<BroadcastCard
			  key={broadcast.id}
			  broadcast={broadcast}
			  season={data?.seasons.find((season) => season.id === broadcast.season_id)}
			  stage={data?.stages.find((stage) => stage.id === broadcast.stage_id)}
			/>
		  ))}
		</div>
	  </div>
	</>
  );
}
