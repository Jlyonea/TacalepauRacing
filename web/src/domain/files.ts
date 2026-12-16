export const IMAGE_MAX_BYTES = 3 * 1024 * 1024;
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
export const PDF_MAX_BYTES = 20 * 1024 * 1024;

export function validateImageFile(file: { size: number; type: string }): string | null {
  if (!IMAGE_TYPES.includes(file.type)) {
	return 'Use uma imagem PNG, JPG, WEBP ou SVG.';
  }
  if (file.size > IMAGE_MAX_BYTES) {
	return 'A imagem deve ter no máximo 3 MB.';
  }
  return null;
}

export function validatePdfFile(file: { size: number; type: string; name: string }): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
	return 'Envie um arquivo PDF.';
  }
  if (file.size > PDF_MAX_BYTES) {
	return 'O PDF deve ter no máximo 20 MB.';
  }
  return null;
}
