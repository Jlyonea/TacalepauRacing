import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingState } from '../components/common/Feedback';
import { useAuth } from './AuthProvider';

interface GuardProps {
  children: ReactNode;
}

function LoginRedirect() {
  const location = useLocation();
  const returnUrl = encodeURIComponent(location.pathname + location.search);
  return <Navigate to={`/entrar?returnUrl=${returnUrl}`} replace />;
}

/** Renders the children only for signed-in users. */
export function RequireAuth({ children }: GuardProps) {
  const { session, loading } = useAuth();
  if (loading) {
	return <LoadingState />;
  }
  return session ? <>{children}</> : <LoginRedirect />;
}

/** Renders the children only for admins; other signed-in users see an access message. */
export function RequireAdmin({ children }: GuardProps) {
  const { session, isAdmin, loading } = useAuth();
  if (loading) {
	return <LoadingState />;
  }
  if (!session) {
	return <LoginRedirect />;
  }
  if (!isAdmin) {
	return (
	  <div className="container py-5">
		<div className="alert alert-warning" role="alert">
		  Esta área é exclusiva para administradores do campeonato.
		</div>
	  </div>
	);
  }
  return <>{children}</>;
}
