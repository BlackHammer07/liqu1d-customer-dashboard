import { afterEach, describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, getInitials, splitEmail } from '#lib/format.js';

const ISO = '2026-12-01T03:21:02.164466Z';
const originalTz = process.env.TZ;

afterEach(() => {
	if (originalTz === undefined) {
		delete process.env.TZ;
	} else {
		process.env.TZ = originalTz;
	}
});

describe('formatDate', () => {
	it('formats the instant in the Mexico City time zone', () => {
		process.env.TZ = 'America/Mexico_City';

		expect(formatDate(ISO)).toMatch(/^30 nov\.? 2026$/);
	});

	it('formats the same instant on another day in UTC', () => {
		process.env.TZ = 'UTC';

		expect(formatDate(ISO)).toMatch(/^1 dic\.? 2026$/);
	});

	it.each(['not-a-date', ''])('returns an em dash for the invalid input %j', (iso) => {
		expect(formatDate(iso)).toBe('—');
	});
});

describe('formatDateTime', () => {
	it('formats the instant with date and time in the Mexico City time zone', () => {
		process.env.TZ = 'America/Mexico_City';

		expect(formatDateTime(ISO)).toMatch(/^30 nov\.? 2026,? 9:21\s?p\.\s?m\.$/);
	});

	it('formats the same instant with date and time in UTC', () => {
		process.env.TZ = 'UTC';

		expect(formatDateTime(ISO)).toMatch(/^1 dic\.? 2026,? 3:21\s?a\.\s?m\.$/);
	});

	it.each(['not-a-date', ''])('returns an em dash for the invalid input %j', (iso) => {
		expect(formatDateTime(iso)).toBe('—');
	});
});

describe('getInitials', () => {
	it('uses the first letters of the first and last words', () => {
		expect(getInitials('Juan Pérez')).toBe('JP');
		expect(getInitials('María de los Ángeles González')).toBe('MG');
	});

	it('uses the first letter of a single word', () => {
		expect(getInitials('  ana  ')).toBe('A');
	});

	it('uppercases accented letters', () => {
		expect(getInitials('ángel ruiz')).toBe('ÁR');
	});

	it('returns a question mark for blank input', () => {
		expect(getInitials('')).toBe('?');
		expect(getInitials('   ')).toBe('?');
	});
});

describe('splitEmail', () => {
	it('splits a normal address at the @', () => {
		expect(splitEmail('juan.perez@example.com')).toEqual({
			local: 'juan.perez',
			domain: 'example.com'
		});
	});

	it('returns null when there is no @', () => {
		expect(splitEmail('juan.perez')).toBeNull();
	});

	it('returns null when the @ is at the start', () => {
		expect(splitEmail('@example.com')).toBeNull();
	});

	it('returns null when the @ is at the end', () => {
		expect(splitEmail('juan.perez@')).toBeNull();
	});

	it('splits at the last @ when there are several', () => {
		expect(splitEmail('a@b@example.com')).toEqual({ local: 'a@b', domain: 'example.com' });
	});
});
