import { digitsOnly, instagramHandle } from './domain/format';

export const DEVELOPER_NAME = 'João Yonéa';
export const DEVELOPER_GITHUB_URL = 'https://github.com/Jlyonea';
export const CHAMPIONSHIP_NAME = 'Tacalepau Racing';

export interface ContactConfig {
  phone: string;
  whatsAppDigits: string;
  instagramHandle: string;
  email: string;
}

export function readContactConfig(env: ImportMetaEnv = import.meta.env): ContactConfig {
  return {
	phone: (env.VITE_CONTACT_PHONE ?? '').trim(),
	whatsAppDigits: digitsOnly(env.VITE_WHATSAPP_PHONE),
	instagramHandle: instagramHandle(env.VITE_CONTACT_INSTAGRAM),
	email: (env.VITE_CONTACT_EMAIL ?? '').trim(),
  };
}

export const contactConfig: ContactConfig = readContactConfig();
