import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';

export function NotFoundPage() {
  return (
	<>
	  <PageHeader title="Página não encontrada" subtitle="Essa curva não existe no traçado." />
	  <div className="container py-5">
		<Link to="/" className="btn btn-brand">
		  Voltar para a home
		</Link>
	  </div>
	</>
  );
}
