import { Link } from 'react-router-dom';
import { listStages, listSeasons, pickDefaultSeason } from '../api/championship';
import { listSponsors } from '../api/content';
import { EmptyState } from '../components/common/Feedback';
import { SponsorCard } from '../components/content/SponsorCard';
import { PUBLIC_NAV } from '../components/layout/navigation';
import { ABOUT_SUMMARY, GENERAL_INFO } from '../content/about';
import { nextStage } from '../domain/calendar';
import { formatStageDate, formatStageTime } from '../domain/format';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

async function loadNextStage() {
  const season = pickDefaultSeason(await listSeasons());
  if (!season) {
	return null;
  }
  const stages = await listStages(season.id);
  const upcoming = nextStage(stages.map((stage) => ({ ...stage, startsAt: stage.starts_at })));
  return upcoming ? { season, stage: upcoming } : null;
}

export function HomePage() {
  useDocumentTitle('');
  const next = useAsync(loadNextStage, []);
  const sponsors = useAsync(() => listSponsors(true), []);

  return (
	<>
	  <section className="hero">
		<div className="container hero-content">
		  <p className="hero-kicker">Campeonato de kart rental</p>
		  <h1 className="hero-title">
			Tacalepau <span className="text-brand">Racing</span>
		  </h1>
		  <p className="hero-text">{ABOUT_SUMMARY}</p>
		  <div className="d-flex flex-wrap gap-2">
			<Link to="/classificacoes" className="btn btn-brand btn-lg">
			  Ver classificações
			</Link>
			<Link to="/calendario" className="btn btn-outline-light btn-lg">
			  Calendário
			</Link>
		  </div>

		  {next.data && (
			<div className="next-stage-card mt-4">
			  <span className="next-stage-label">Próxima etapa · {next.data.season.name}</span>
			  <strong className="next-stage-name">
				Etapa {next.data.stage.stage_number} - {next.data.stage.name}
			  </strong>
			  <span>
				{formatStageDate(next.data.stage.starts_at)} às {formatStageTime(next.data.stage.starts_at)}
				{next.data.stage.track && ` · ${next.data.stage.track}`}
			  </span>
			</div>
		  )}
		</div>
	  </section>

	  <section className="section">
		<div className="container">
		  <h2 className="section-title">Explore</h2>
		  <div className="row g-3">
			{PUBLIC_NAV.map((item) => (
			  <div key={item.to} className="col-sm-6 col-lg-4">
				<Link to={item.to} className="shortcut-card">
				  <span className="shortcut-title">{item.label}</span>
				  <span className="shortcut-text">{item.description}</span>
				  <span className="shortcut-arrow" aria-hidden="true">
					→
				  </span>
				</Link>
			  </div>
			))}
		  </div>
		</div>
	  </section>

	  <section className="section section-alt">
		<div className="container">
		  <div className="row g-4 align-items-center">
			<div className="col-lg-6">
			  <h2 className="section-title">Sobre o campeonato</h2>
			  <p className="lead">{ABOUT_SUMMARY}</p>
			  <Link to="/quem-somos" className="btn btn-outline-brand">
				Conheça o Tacalepau Racing
			  </Link>
			</div>
			<div className="col-lg-6">
			  <div className="row g-3">
				{GENERAL_INFO.map((info) => (
				  <div key={info.title} className="col-sm-4 col-lg-12 col-xl-4">
					<div className="info-card">
					  <strong>{info.title}</strong>
					  <span>{info.text}</span>
					</div>
				  </div>
				))}
			  </div>
			</div>
		  </div>
		</div>
	  </section>

	  <section className="section">
		<div className="container">
		  <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
			<h2 className="section-title mb-0">Patrocinadores</h2>
			<Link to="/patrocinadores" className="link-brand">
			  Ver todos →
			</Link>
		  </div>
		  {sponsors.data && sponsors.data.length > 0 ? (
			<div className="sponsor-grid">
			  {sponsors.data.map((sponsor) => (
				<SponsorCard key={sponsor.id} sponsor={sponsor} />
			  ))}
			</div>
		  ) : (
			!sponsors.loading && <EmptyState>Em breve, nossos patrocinadores aparecerão aqui.</EmptyState>
		  )}
		</div>
	  </section>
	</>
  );
}
