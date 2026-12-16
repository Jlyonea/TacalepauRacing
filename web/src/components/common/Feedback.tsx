import type { ReactNode } from 'react';

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return (
	<div className="d-flex align-items-center gap-2 py-4 text-secondary" role="status">
	  <span className="spinner-border spinner-border-sm text-brand" aria-hidden="true" />
	  <span>{label}</span>
	</div>
  );
}

export function ErrorAlert({ message }: { message: string | null | undefined }) {
  if (!message) {
	return null;
  }
  return (
	<div className="alert alert-danger" role="alert">
	  {message}
	</div>
  );
}

export function SuccessAlert({ message }: { message: string | null | undefined }) {
  if (!message) {
	return null;
  }
  return (
	<div className="alert alert-success" role="status">
	  {message}
	</div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>;
}
