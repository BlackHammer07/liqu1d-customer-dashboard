const INVALID_DATE = '—';

/**
 * Formats an ISO-8601 date as a medium date in the current time zone (D10).
 * The formatter is created on each call so the time zone is resolved at call time.
 */
export function formatDate(iso: string): string {
	const date = new Date(iso);

	if (Number.isNaN(date.getTime())) {
		return INVALID_DATE;
	}

	return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(date);
}

/**
 * Formats an ISO-8601 date as medium date plus short time in the current time zone (D10).
 * The formatter is created on each call so the time zone is resolved at call time.
 */
export function formatDateTime(iso: string): string {
	const date = new Date(iso);

	if (Number.isNaN(date.getTime())) {
		return INVALID_DATE;
	}

	return new Intl.DateTimeFormat('es-MX', {
		dateStyle: 'medium',
		timeStyle: 'short'
	}).format(date);
}

/**
 * Splits an email at its last `@` so the UI can offer a line break after it.
 * Returns null when the address is missing, starts or ends with `@`.
 */
export function splitEmail(email: string): { local: string; domain: string } | null {
	const at = email.lastIndexOf('@');

	if (at <= 0 || at === email.length - 1) {
		return null;
	}

	return { local: email.slice(0, at), domain: email.slice(at + 1) };
}

/**
 * Extracts up to two initials from a name: the first letter of the first word
 * and the first letter of the last word. Unicode-safe via Array.from.
 */
export function getInitials(name: string): string {
	const words = name.split(' ').filter((word) => word.length > 0);

	if (words.length === 0) {
		return '?';
	}

	const first = Array.from(words[0])[0].toLocaleUpperCase('es-MX');

	if (words.length === 1) {
		return first;
	}

	const last = Array.from(words[words.length - 1])[0].toLocaleUpperCase('es-MX');

	return first + last;
}
