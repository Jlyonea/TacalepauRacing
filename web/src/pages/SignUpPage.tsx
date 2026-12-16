import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { ErrorAlert, SuccessAlert } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { validatePassword } from '../domain/account';
import { errorMessage } from '../hooks/useAsync';
import { requireSupabase } from '../lib/supabase';

export function SignUpPage() {
  const { session } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (session && !success) {
	return <Navigate to="/minha-conta" replace />;
  }

  async function handleSubmit(event: FormEvent) {
	event.preventDefault();
	setError(null);
	const passwordError = validatePassword(password, confirmation);
	if (passwordError) {
	  setError(passwordError);
	  return;
	}

	setSubmitting(true);
	try {
	  const { data, error: signUpError } = await requireSupabase().auth.signUp({
		email: email.trim(),
		password,
		options: {
		  data: { full_name: fullName.trim(), phone: phone.trim() },
		  emailRedirectTo: `${window.location.origin}/minha-conta`,
		},
	  });
	  if (signUpError) {
		throw signUpError;
	  }
	  setSuccess(
		data.session
		  ? 'Conta criada com sucesso!'
		  : 'Conta criada! Enviamos um link de confirmação para o seu e-mail. Confirme para conseguir entrar.',
	  );
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setSubmitting(false);
	}
  }

  return (
	<>
	  <PageHeader title="Criar conta" subtitle="Cadastre-se para acompanhar o campeonato." />
	  <div className="container py-5">
		<div className="auth-card">
		  <SuccessAlert message={success} />
		  {success ? (
			<Link to={session ? '/minha-conta' : '/entrar'} className="btn btn-brand w-100">
			  {session ? 'Ir para minha conta' : 'Ir para o login'}
			</Link>
		  ) : (
			<form onSubmit={handleSubmit} noValidate={false}>
			  <ErrorAlert message={error} />
			  <div className="mb-3">
				<label htmlFor="signup-name" className="form-label">
				  Nome completo
				</label>
				<input id="signup-name" className="form-control" required value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
			  </div>
			  <div className="mb-3">
				<label htmlFor="signup-phone" className="form-label">
				  Telefone
				</label>
				<input id="signup-phone" type="tel" className="form-control" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
			  </div>
			  <div className="mb-3">
				<label htmlFor="signup-email" className="form-label">
				  E-mail
				</label>
				<input id="signup-email" type="email" className="form-control" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
			  </div>
			  <div className="mb-3">
				<label htmlFor="signup-password" className="form-label">
				  Senha
				</label>
				<input id="signup-password" type="password" className="form-control" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
			  </div>
			  <div className="mb-4">
				<label htmlFor="signup-confirmation" className="form-label">
				  Confirmar senha
				</label>
				<input id="signup-confirmation" type="password" className="form-control" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" />
			  </div>
			  <button type="submit" className="btn btn-brand w-100" disabled={submitting}>
				{submitting ? 'Criando conta...' : 'Criar conta'}
			  </button>
			  <p className="text-center small mt-3 mb-0">
				Já tem conta?{' '}
				<Link to="/entrar" className="link-brand">
				  Entrar
				</Link>
			  </p>
			</form>
		  )}
		</div>
	  </div>
	</>
  );
}
