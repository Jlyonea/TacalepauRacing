import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { ABOUT_CHAMPIONSHIP, ABOUT_HISTORY, CATEGORIES_INFO, HOW_IT_WORKS } from '../content/about';

export function AboutPage() {
  return (
	<>
	  <PageHeader title="Quem somos" subtitle="Conheça o campeonato, sua história e como tudo funciona." />
	  <div className="container py-5">
		<section className="mb-5">
		  <h2 className="section-title">O campeonato</h2>
		  {ABOUT_CHAMPIONSHIP.map((paragraph) => (
			<p key={paragraph}>{paragraph}</p>
		  ))}
		</section>

		<section className="mb-5">
		  <h2 className="section-title">História</h2>
		  {ABOUT_HISTORY.map((paragraph) => (
			<p key={paragraph}>{paragraph}</p>
		  ))}
		</section>

		<section className="mb-5">
		  <h2 className="section-title">Como funciona</h2>
		  <div className="row g-3">
			{HOW_IT_WORKS.map((item) => (
			  <div key={item.title} className="col-md-6">
				<div className="info-card h-100">
				  <strong>{item.title}</strong>
				  <span>{item.text}</span>
				</div>
			  </div>
			))}
		  </div>
		  <Link to="/regulamento" className="btn btn-outline-brand mt-3">
			Ler o regulamento
		  </Link>
		</section>

		<section>
		  <h2 className="section-title">Categorias</h2>
		  <div className="row g-3">
			{CATEGORIES_INFO.map((category) => (
			  <div key={category.slug} className="col-sm-6 col-lg-3">
				<div className="category-card h-100">
				  <span className="category-card-name">{category.name}</span>
				  <span>{category.description}</span>
				</div>
			  </div>
			))}
		  </div>
		</section>
	  </div>
	</>
  );
}
