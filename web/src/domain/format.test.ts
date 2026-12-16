import { describe, expect, it } from 'vitest';
import {
  digitsOnly,
  formatDateOnly,
  formatStageTime,
  fromDateTimeLocalValue,
  instagramUrl,
  safeExternalUrl,
  toDateTimeLocalValue,
  whatsAppUrl,
  youTubeThumbnailUrl,
  youTubeVideoId,
} from './format';

describe('contact links', () => {
  it('builds WhatsApp, Instagram and digits', () => {
	expect(digitsOnly('+55 (11) 99999-0000')).toBe('5511999990000');
	expect(whatsAppUrl('55 11 99999-0000')).toBe('https://wa.me/5511999990000');
	expect(whatsAppUrl('5511', 'Olá!')).toBe('https://wa.me/5511?text=Ol%C3%A1!');
	expect(instagramUrl('@tacalepau')).toBe('https://instagram.com/tacalepau');
  });
});

describe('dates', () => {
  it('formats the stage time in Sao Paulo', () => {
	expect(formatStageTime('2026-03-07T13:00:00Z')).toBe('10:00');
  });

  it('formats date-only values without shifting the day', () => {
	expect(formatDateOnly('2026-03-07')).toBe('07/03/2026');
  });

  it('round-trips datetime-local values', () => {
	const iso = fromDateTimeLocalValue('2026-03-07T10:30');
	expect(iso).not.toBeNull();
	expect(toDateTimeLocalValue(iso)).toBe('2026-03-07T10:30');
	expect(fromDateTimeLocalValue('')).toBeNull();
  });
});

describe('youTubeVideoId', () => {
  it('reads the id from common links', () => {
	expect(youTubeVideoId('https://www.youtube.com/watch?v=abc123')).toBe('abc123');
	expect(youTubeVideoId('https://youtu.be/xyz789')).toBe('xyz789');
	expect(youTubeVideoId('https://www.youtube.com/live/live42?si=1')).toBe('live42');
	expect(youTubeThumbnailUrl('https://youtu.be/xyz789')).toBe('https://img.youtube.com/vi/xyz789/hqdefault.jpg');
  });

  it('returns null for other links', () => {
	expect(youTubeVideoId('https://twitch.tv/tacalepau')).toBeNull();
	expect(youTubeVideoId('not a url')).toBeNull();
  });
});

describe('safeExternalUrl', () => {
  it('accepts only http and https links', () => {
	expect(safeExternalUrl('https://drive.google.com/x')).toBe('https://drive.google.com/x');
	expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
	expect(safeExternalUrl('')).toBeNull();
  });
});
