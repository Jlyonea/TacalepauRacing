import { CHAMPIONSHIP_NAME, contactConfig, DEVELOPER_GITHUB_URL, DEVELOPER_NAME } from '../../config';
import { telUrl } from '../../domain/format';

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
	<footer className="site-footer">
	  <div className="container d-flex flex-column flex-md-row flex-wrap align-items-center justify-content-between gap-2 py-4">
		<span>
		  © {year} {CHAMPIONSHIP_NAME}. Todos os direitos reservados.
		</span>
		<span>
		  Desenvolvido por{' '}
		  <a href={DEVELOPER_GITHUB_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
			{DEVELOPER_NAME}
		  </a>
		</span>
		{contactConfig.phone && (
		  <span>
			Contato:{' '}
			<a href={telUrl(contactConfig.phone)} className="footer-link">
			  {contactConfig.phone}
			</a>
		  </span>
		)}
	  </div>
	</footer>
  );
}
