import { describe, expect, it } from 'vitest';
import { safeReturnUrl, validateAvatar, validatePassword } from './account';

describe('validatePassword', () => {
  it('requires a minimum length', () => {
	expect(validatePassword('short', 'short')).toMatch(/pelo menos/);
  });

  it('requires the confirmation to match', () => {
	expect(validatePassword('longpassword', 'different1')).toBe('As senhas não conferem.');
  });

  it('accepts a valid password', () => {
	expect(validatePassword('longpassword', 'longpassword')).toBeNull();
  });
});

describe('safeReturnUrl', () => {
  it('keeps relative paths', () => {
	expect(safeReturnUrl('/admin/resultados?x=1')).toBe('/admin/resultados?x=1');
  });

  it('rejects absolute and protocol-relative urls', () => {
	expect(safeReturnUrl('https://evil.example')).toBe('/minha-conta');
	expect(safeReturnUrl('//evil.example')).toBe('/minha-conta');
	expect(safeReturnUrl('/\\evil.example')).toBe('/minha-conta');
	expect(safeReturnUrl(null, '/')).toBe('/');
  });
});

describe('validateAvatar', () => {
  it('accepts small images', () => {
	expect(validateAvatar({ size: 1000, type: 'image/png' })).toBeNull();
  });

  it('rejects other types and large files', () => {
	expect(validateAvatar({ size: 1000, type: 'application/pdf' })).not.toBeNull();
	expect(validateAvatar({ size: 3 * 1024 * 1024, type: 'image/jpeg' })).not.toBeNull();
  });
});
