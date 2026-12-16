import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { ErrorAlert, SuccessAlert } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { safeReturnUrl } from '../domain/account';
import { errorMessage } from '../hooks/useAsync';
import { requireSupabase } from '../lib/supabase';

function loginErrorMessage(reason: unknown): string {
  const message = errorMessage(reason);
  if (/invalid login credentials/i.test(message)) {
	return 'E-mail ou senha inválidos.';
  }
  if (/email not confirmed/i.test(message)) {
	return 'Confirme seu e-mail antes de entrar (veja o link que enviamos).';
  }
  return message;
}

export function LoginPage() {
  const { session, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const returnUrl = safeReturnUrl(searchParams.get('returnUrl'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) {
	return <Navigate to={returnUrl} replace />;
  }

  async function handleSubmit(event: FormEvent) {
	event.preventDefault();
	setError(null);
	setInfo(null);
	setSubmitting(true);
	try {
	  const { error: signInError } = await requireSupabase().auth.signInWithPassword({ email: email.trim(), password });
	  if (signInError) {
		throw signInError;
	  }
	} catch (reason) {
	  setError(loginErrorMessage(reason));
	} finally {
	  setSubmitting(false);
	}
  }

  async function handleForgotPassword() {
	setError(null);
	setInfo(null);
	if (!email.trim()) {
	  setError('Informe seu e-mail para receber o link de redefinição de senha.');
	  return;
	}
	try {
	  const { error: resetError } = await requireSupabase().auth.resetPasswordForEmail(email.trim(), {
		redirectTo: `${window.location.origin}/minha-conta`,
	  });
	  if (resetError) {
		throw resetError;
	  }
	  setInfo('Se o e-mail estiver cadastrado, você receberá um link para criar uma nova senha.');
	} catch (reason) {
	  setError(errorMessage(reason));
	}
  }

  return (
	<>
	  <PageHeader title="Entrar" subtitle="Acesse sua conta do Tacalepau Racing." />
	  <div className="container py-5">
		<form className="auth-card" onSubmit={handleSubmit}>
		  <ErrorAlert message={error} />
		  <SuccessAlert message={info} />
		  <div className="mb-3">
			<label htmlFor="login-email" className="form-label">
			  E-mail
			</label>
			<input id="login-email" type="email" className="form-control" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
		  </div>
		  <div className="mb-2">
			<label htmlFor="login-password" className="form-label">
			  Senha
			</label>
			<input id="login-password" type="password" className="form-control" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
		  </div>
		  <div className="text-end mb-4">
			<button type="button" className="btn btn-link btn-sm link-brand p-0" onClick={handleForgotPassword}>
			  Esqueci minha senha
			</button>
		  </div>
		  <button type="submit" className="btn btn-brand w-100" disabled={submitting}>
			{submitting ? 'Entrando...' : 'Entrar'}
		  </button>
		  <p className="text-center small mt-3 mb-0">
			Ainda não tem conta?{' '}
			<Link to="/cadastro" className="link-brand">
			  Criar conta
			</Link>
		  </p>
		</form>
	  </div>
	</>
  );
}
