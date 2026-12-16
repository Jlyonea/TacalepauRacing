import { CHAMPIONSHIP_TIME_ZONE } from './calendar';

export function digitsOnly(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

export function instagramHandle(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/^@/, '');
}

export function whatsAppUrl(digits: string, message?: string): string {
  const base = `https://wa.me/${digitsOnly(digits)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function instagramUrl(handle: string): string {
  return `https://instagram.com/${instagramHandle(handle)}`;
}

export function telUrl(phone: string): string {
  return `tel:${digitsOnly(phone)}`;
}

/** "sáb., 07/03/2026" in the championship time zone. */
export function formatStageDate(iso: string | null): string {
  if (!iso) {
	return 'Data a definir';
  }
  return new Intl.DateTimeFormat('pt-BR', {
	timeZone: CHAMPIONSHIP_TIME_ZONE,
	weekday: 'short',
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
  }).format(new Date(iso));
}

/** "10:00" in the championship time zone. */
export function formatStageTime(iso: string | null): string {
  if (!iso) {
	return '';
  }
  return new Intl.DateTimeFormat('pt-BR', {
	timeZone: CHAMPIONSHIP_TIME_ZONE,
	hour: '2-digit',
	minute: '2-digit',
  }).format(new Date(iso));
}

/** Formats a date-only value (yyyy-mm-dd) without shifting it by the time zone. */
export function formatDateOnly(value: string | null): string {
  if (!value) {
	return '';
  }
  const [year, month, day] = value.split('-');
  return day && month && year ? `${day}/${month}/${year}` : value;
}

/** Value for <input type="datetime-local"> in the browser time zone. */
export function toDateTimeLocalValue(iso: string | null): string {
  if (!iso) {
	return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
	return '';
  }
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(value: string): string | null {
  if (!value) {
	return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** YouTube video id from watch, short, live and youtu.be links. */
export function youTubeVideoId(url: string): string | null {
  try {
	const parsed = new URL(url);
	const host = parsed.hostname.replace(/^www\.|^m\./, '');
	if (host === 'youtu.be') {
	  return parsed.pathname.slice(1) || null;
	}
	if (host === 'youtube.com') {
	  const fromQuery = parsed.searchParams.get('v');
	  if (fromQuery) {
		return fromQuery;
	  }
	  const match = parsed.pathname.match(/^\/(?:live|shorts|embed)\/([^/?#]+)/);
	  return match ? match[1] : null;
	}
  } catch {
	return null;
  }
  return null;
}

export function youTubeThumbnailUrl(url: string): string | null {
  const id = youTubeVideoId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

/** Keeps only http(s) links so admin-entered URLs cannot run scripts. */
export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) {
	return null;
  }
  try {
	const parsed = new URL(url.trim());
	return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
	return null;
  }
}
