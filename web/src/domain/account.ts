export const MIN_PASSWORD_LENGTH = 8;

/** Returns an error message, or null when the password can be used. */
export function validatePassword(password: string, confirmation: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
	return `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  if (password !== confirmation) {
	return 'As senhas não conferem.';
  }
  return null;
}

/** Only relative paths are accepted as return URLs (prevents open redirects). */
export function safeReturnUrl(value: string | null | undefined, fallback = '/minha-conta'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
	return fallback;
  }
  return value;
}

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateAvatar(file: { size: number; type: string }): string | null {
  if (!AVATAR_TYPES.includes(file.type)) {
	return 'Use uma imagem JPG, PNG ou WEBP.';
  }
  if (file.size > AVATAR_MAX_BYTES) {
	return 'A foto deve ter no máximo 2 MB.';
  }
  return null;
}
