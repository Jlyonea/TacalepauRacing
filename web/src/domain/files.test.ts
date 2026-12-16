import { describe, expect, it } from 'vitest';
import { validateImageFile, validatePdfFile } from './files';

describe('validateImageFile', () => {
  it('accepts supported images', () => {
	expect(validateImageFile({ size: 1000, type: 'image/svg+xml' })).toBeNull();
  });

  it('rejects other types and large images', () => {
	expect(validateImageFile({ size: 1000, type: 'image/gif' })).not.toBeNull();
	expect(validateImageFile({ size: 4 * 1024 * 1024, type: 'image/png' })).not.toBeNull();
  });
});

describe('validatePdfFile', () => {
  it('accepts pdf files', () => {
	expect(validatePdfFile({ size: 1000, type: 'application/pdf', name: 'regulamento.pdf' })).toBeNull();
	expect(validatePdfFile({ size: 1000, type: '', name: 'REGULAMENTO.PDF' })).toBeNull();
  });

  it('rejects other files and large pdfs', () => {
	expect(validatePdfFile({ size: 1000, type: 'text/plain', name: 'a.txt' })).not.toBeNull();
	expect(validatePdfFile({ size: 21 * 1024 * 1024, type: 'application/pdf', name: 'a.pdf' })).not.toBeNull();
  });
});
