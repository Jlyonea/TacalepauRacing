import { listStages } from '../api/championship';
import { EmptyState, ErrorAlert, LoadingState } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { SeasonSelect } from '../components/common/SeasonSelect';
import { buildCalendar, nextStage, undatedStages, zonedDateParts, type CalendarStage } from '../domain/calendar';
import { formatStageDate, formatStageTime } from '../domain/format';
import { useAsync } from '../hooks/useAsync';
import { useSeasonSelection } from '../hooks/useSeasonSelection';

function StageItem({ stage, isNext }: { stage: CalendarStage; isNext: boolean }) {
  const day = stage.startsAt ? zonedDateParts(stage.startsAt)?.day : null;
  return (
	<li className={`calendar-stage${isNext ? ' is-next' : ''}`}>
	  {day && <span className="calendar-day">{String(day).padStart(2, '0')}</span>}
	  <span className="calendar-stage-info">
		<strong>
		  Etapa {stage.stageNumber} - {stage.name}
		</strong>
		<span>
		  {formatStageDate(stage.startsAt)}
		  {stage.startsAt && ` · ${formatStageTime(stage.startsAt)}`}
		</span>
		{stage.track && <span className="text-secondary">{stage.track}</span>}
		{isNext && <span className="badge text-bg-brand align-self-start">Próxima</span>}
	  </span>
	</li>
  );
}

export function CalendarPage() {
  const selection = useSeasonSelection();
  const { season, seasonId } = selection;
  const stages = useAsync(async () => (seasonId === null ? [] : listStages(seasonId)), [seasonId]);

  const calendarStages: CalendarStage[] = (stages.data ?? []).map((stage) => ({
	id: stage.id,
	stageNumber: stage.stage_number,
	name: stage.name,
	track: stage.track,
	startsAt: stage.starts_at,
  }));
  const months = season ? buildCalendar(season.year, calendarStages) : [];
  const undated = undatedStages(calendarStages);
  const next = nextStage(calendarStages);
  const today = zonedDateParts(new Date().toISOString());

  return (
	<>
	  <PageHeader title="Calendário" subtitle={season ? `Etapas da ${season.name}` : 'Datas e horários das etapas.'}>
		<SeasonSelect seasons={selection.seasons} value={seasonId} onChange={selection.setSeasonId} />
	  </PageHeader>
	  <div className="container py-5">
		<ErrorAlert message={selection.error ?? stages.error} />
		{(selection.loading || stages.loading) && <LoadingState />}
		{!selection.loading && selection.seasons.length === 0 && <EmptyState>Nenhuma temporada cadastrada ainda.</EmptyState>}
		{season && (
		  <div className="calendar-grid">
			{months.map((month) => (
			  <article
				key={month.month}
				className={`calendar-month${month.stages.length > 0 ? ' has-stages' : ''}${
				  today && today.year === season.year && today.month === month.month ? ' is-current' : ''
				}`}
			  >
				<h2 className="calendar-month-name">{month.name}</h2>
				{month.stages.length > 0 ? (
				  <ul className="calendar-stages">
					{month.stages.map((stage) => (
					  <StageItem key={stage.id} stage={stage} isNext={next?.id === stage.id} />
					))}
				  </ul>
				) : (
				  <p className="calendar-empty">Sem etapas</p>
				)}
			  </article>
			))}
		  </div>
		)}
		{undated.length > 0 && (
		  <section className="mt-4">
			<h2 className="h5 section-title">Datas a definir</h2>
			<ul className="calendar-stages">
			  {undated.map((stage) => (
				<StageItem key={stage.id} stage={stage} isNext={false} />
			  ))}
			</ul>
		  </section>
		)}
	  </div>
	</>
  );
}
