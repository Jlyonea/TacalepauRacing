import type { StageScore, StandingsRow, StandingsStage } from '../../domain/standings';

interface StandingsTableProps {
  rows: readonly StandingsRow[];
  stages: readonly StandingsStage[];
  discardEnabled: boolean;
  highlightEntryIds?: ReadonlySet<number>;
}

function StageCell({ score }: { score: StageScore }) {
  if (!score.held) {
	return <td className="text-center text-secondary">-</td>;
  }
  const title = [
	score.position ? `${score.position}º lugar` : null,
	`${score.positionPoints} pts de posição`,
	score.pole ? 'pole (+1)' : null,
	score.fastestLap ? 'volta mais rápida (+1)' : null,
	score.discarded ? 'pontos de posição descartados' : null,
  ]
	.filter(Boolean)
	.join(' · ');

  return (
	<td className={`text-center stage-cell${score.discarded ? ' is-discarded' : ''}`} title={title}>
	  <span className="stage-points">{score.participated ? score.positionPoints : 0}</span>
	  {(score.pole || score.fastestLap) && (
		<span className="stage-badges">
		  {score.pole && <span className="badge-bonus" aria-label="Pole">P</span>}
		  {score.fastestLap && <span className="badge-bonus" aria-label="Volta mais rápida">V</span>}
		</span>
	  )}
	</td>
  );
}

export function StandingsTable({ rows, stages, discardEnabled, highlightEntryIds }: StandingsTableProps) {
  const orderedStages = [...stages].sort((a, b) => a.stageNumber - b.stageNumber);
  return (
	<div className="table-responsive standings-wrapper">
	  <table className="table table-dark table-hover align-middle standings-table mb-0">
		<thead>
		  <tr>
			<th scope="col" className="text-center">Pos.</th>
			<th scope="col" className="text-center">Nº</th>
			<th scope="col">Piloto</th>
			{orderedStages.map((stage) => (
			  <th key={stage.stageId} scope="col" className="text-center" title={stage.name}>
				E{stage.stageNumber}
			  </th>
			))}
			<th scope="col" className="text-center" title="Pontos de pole e volta mais rápida">Bônus</th>
			{discardEnabled && <th scope="col" className="text-center">Descarte</th>}
			<th scope="col" className="text-center">Total</th>
		  </tr>
		</thead>
		<tbody>
		  {rows.map((row) => (
			<tr
			  key={row.entryId}
			  className={`${row.rank <= 3 ? `podium-${row.rank}` : ''}${highlightEntryIds?.has(row.entryId) ? ' is-highlighted' : ''}`}
			>
			  <td className="text-center fw-bold rank-cell">{row.rank}º</td>
			  <td className="text-center text-secondary">{row.kartNumber ?? '-'}</td>
			  <td className="fw-semibold">{row.driverName}</td>
			  {row.stages.map((score) => (
				<StageCell key={score.stageId} score={score} />
			  ))}
			  <td className="text-center">{row.bonusPoints}</td>
			  {discardEnabled && <td className="text-center text-secondary">{row.discardedPoints > 0 ? `-${row.discardedPoints}` : '0'}</td>}
			  <td className="text-center fw-bold total-cell">{row.totalPoints}</td>
			</tr>
		  ))}
		</tbody>
	  </table>
	</div>
  );
}

export function StandingsLegend({ discardEnabled }: { discardEnabled: boolean }) {
  return (
	<p className="standings-legend small text-secondary mt-2 mb-0">
	  E = etapa (pontos de posição) · <span className="badge-bonus">P</span> pole (+1) ·{' '}
	  <span className="badge-bonus">V</span> volta mais rápida (+1)
	  {discardEnabled && (
		<>
		  {' '}
		  · <span className="legend-discarded">riscado</span> = etapa descartada
		</>
	  )}
	</p>
  );
}
