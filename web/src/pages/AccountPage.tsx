import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { uploadPublicFile, removePublicFile } from '../api/content';
import { updateOwnProfile } from '../api/profiles';
import { useAuth } from '../auth/AuthProvider';
import { ErrorAlert, LoadingState, SuccessAlert } from '../components/common/Feedback';
import { PageHeader } from '../components/common/PageHeader';
import { validateAvatar, validatePassword } from '../domain/account';
import { errorMessage } from '../hooks/useAsync';
import { publicFileUrl, requireSupabase } from '../lib/supabase';

function ProfileForm() {
  const { session, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
	setFullName(profile?.full_name ?? '');
	setPhone(profile?.phone ?? '');
  }, [profile]);

  useEffect(() => {
	if (!avatarFile) {
	  setPreview(null);
	  return;
	}
	const url = URL.createObjectURL(avatarFile);
	setPreview(url);
	return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
	const file = event.target.files?.[0] ?? null;
	setError(null);
	if (file) {
	  const avatarError = validateAvatar(file);
	  if (avatarError) {
		setError(avatarError);
		event.target.value = '';
		return;
	  }
	}
	setAvatarFile(file);
  }

  async function handleSubmit(event: FormEvent) {
	event.preventDefault();
	if (!session) {
	  return;
	}
	setError(null);
	setSuccess(null);
	setSaving(true);
	try {
	  let avatarPath = profile?.avatar_url ?? null;
	  if (avatarFile) {
		avatarPath = await uploadPublicFile(`avatars/${session.user.id}`, avatarFile);
	  }
	  await updateOwnProfile(session.user.id, { full_name: fullName.trim(), phone: phone.trim(), avatar_url: avatarPath });
	  if (avatarFile && profile?.avatar_url && profile.avatar_url !== avatarPath) {
		await removePublicFile(profile.avatar_url).catch(() => undefined);
	  }
	  setAvatarFile(null);
	  await refreshProfile();
	  setSuccess('Perfil atualizado.');
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setSaving(false);
	}
  }

  const avatarUrl = preview ?? publicFileUrl(profile?.avatar_url);

  return (
	<form className="panel h-100" onSubmit={handleSubmit}>
	  <h2 className="h5 mb-3">Perfil</h2>
	  <ErrorAlert message={error} />
	  <SuccessAlert message={success} />
	  <div className="d-flex align-items-center gap-3 mb-3">
		<div className="avatar">{avatarUrl ? <img src={avatarUrl} alt="Sua foto" /> : <span>{(fullName || '?').charAt(0).toUpperCase()}</span>}</div>
		<div>
		  <label htmlFor="account-avatar" className="form-label mb-1">
			Foto
		  </label>
		  <input id="account-avatar" type="file" accept="image/jpeg,image/png,image/webp" className="form-control form-control-sm" onChange={handleAvatarChange} />
		  <span className="form-text">JPG, PNG ou WEBP até 2 MB.</span>
		</div>
	  </div>
	  <div className="mb-3">
		<label htmlFor="account-email" className="form-label">
		  E-mail
		</label>
		<input id="account-email" className="form-control" value={session?.user.email ?? ''} disabled readOnly />
	  </div>
	  <div className="mb-3">
		<label htmlFor="account-name" className="form-label">
		  Nome completo
		</label>
		<input id="account-name" className="form-control" required value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
	  </div>
	  <div className="mb-4">
		<label htmlFor="account-phone" className="form-label">
		  Telefone
		</label>
		<input id="account-phone" type="tel" className="form-control" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />
	  </div>
	  <button type="submit" className="btn btn-brand" disabled={saving}>
		{saving ? 'Salvando...' : 'Salvar perfil'}
	  </button>
	</form>
  );
}

function PasswordForm() {
  const { passwordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
	event.preventDefault();
	setError(null);
	setSuccess(null);
	const passwordError = validatePassword(password, confirmation);
	if (passwordError) {
	  setError(passwordError);
	  return;
	}
	setSaving(true);
	try {
	  const { error: updateError } = await requireSupabase().auth.updateUser({ password });
	  if (updateError) {
		throw updateError;
	  }
	  setPassword('');
	  setConfirmation('');
	  setSuccess('Senha alterada.');
	} catch (reason) {
	  setError(errorMessage(reason));
	} finally {
	  setSaving(false);
	}
  }

  return (
	<form className="panel h-100" onSubmit={handleSubmit}>
	  <h2 className="h5 mb-3">Trocar senha</h2>
	  {passwordRecovery && <div className="alert alert-info small">Defina sua nova senha abaixo.</div>}
	  <ErrorAlert message={error} />
	  <SuccessAlert message={success} />
	  <div className="mb-3">
		<label htmlFor="account-password" className="form-label">
		  Nova senha
		</label>
		<input id="account-password" type="password" className="form-control" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
	  </div>
	  <div className="mb-4">
		<label htmlFor="account-password-confirmation" className="form-label">
		  Confirmar nova senha
		</label>
		<input
		  id="account-password-confirmation"
		  type="password"
		  className="form-control"
		  required
		  value={confirmation}
		  onChange={(event) => setConfirmation(event.target.value)}
		  autoComplete="new-password"
		/>
	  </div>
	  <button type="submit" className="btn btn-brand" disabled={saving}>
		{saving ? 'Salvando...' : 'Trocar senha'}
	  </button>
	</form>
  );
}

export function AccountPage() {
  const { loading } = useAuth();
  return (
	<>
	  <PageHeader title="Minha conta" subtitle="Seus dados de acesso e perfil." />
	  <div className="container py-5">
		{loading ? (
		  <LoadingState />
		) : (
		  <div className="row g-4">
			<div className="col-lg-7">
			  <ProfileForm />
			</div>
			<div className="col-lg-5">
			  <PasswordForm />
			</div>
		  </div>
		)}
	  </div>
	</>
  );
}
