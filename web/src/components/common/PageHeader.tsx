import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}

/** Page title band; also sets the document title. */
export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  useDocumentTitle(title);
  return (
	<header className="page-header">
	  <div className="container">
		<div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
		  <div>
			<h1 className="page-title">{title}</h1>
			{subtitle && <p className="page-subtitle">{subtitle}</p>}
		  </div>
		  {children && <div className="page-header-actions">{children}</div>}
		</div>
	  </div>
	</header>
  );
}
