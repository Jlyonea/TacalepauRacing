import { Link } from 'react-router-dom';

/** Visible warning for admins when the season has no points table. */
export function MissingPointsTableWarning({ seasonName }: { seasonName: string }) {
  return (
	<div className="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
	  <span>
		<strong>Atenção:</strong> a tabela de pontos por posição da {seasonName} ainda não foi cadastrada. Os pontos não serão
		calculados automaticamente pela posição.
	  </span>
	  <Link to="/admin/pontuacao" className="btn btn-sm btn-dark">
		Cadastrar pontos
	  </Link>
	</div>
  );
}
