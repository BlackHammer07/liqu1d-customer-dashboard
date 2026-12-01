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
