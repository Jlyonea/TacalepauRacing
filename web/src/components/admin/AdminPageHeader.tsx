import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function AdminPageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  useDocumentTitle(`Admin - ${title}`);
  return (
	<div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
	  <div>
		<h1 className="h3 mb-1">{title}</h1>
		{description && <p className="text-secondary mb-0">{description}</p>}
	  </div>
	  {children}
	</div>
  );
}

export function confirmAction(message: string): boolean {
  return window.confirm(message);
}
