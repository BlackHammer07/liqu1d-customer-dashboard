import { describe, expect, it } from 'vitest';
import {
	FILTER_OPTIONS,
	STATUS_META,
	filterCustomers,
	summarizeCustomers
} from '#lib/customers.js';
import { CUSTOMER_STATUSES, type Customer } from '#lib/types.js';

const CUSTOMERS: readonly Customer[] = [
	{
		id: '4f0b1f0a-0000-4000-8000-000000000001',
		name: 'Juan Pérez',
		email: 'juan.perez@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-28T10:15:00Z'
	},
	{
		id: '4f0b1f0a-0000-4000-8000-000000000002',
		name: 'Ana Gómez',
		email: 'ana.gomez@example.com',
		status: 'PENDING',
		created_at: '2026-11-27T09:00:00Z'
	},
	{
		id: '4f0b1f0a-0000-4000-8000-000000000003',
		name: 'Lucía Fernández',
		email: 'lucia.fernandez@example.com',
		status: 'BLOCKED',
		created_at: '2026-11-26T18:30:00Z'
	},
	{
		id: '4f0b1f0a-0000-4000-8000-000000000004',
		name: 'Carlos Ruiz',
		email: 'carlos.ruiz@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-25T08:45:00Z'
	}
];

describe('filterCustomers', () => {
	it('returns every customer, in input order, for ALL with an empty query', () => {
		const snapshot = [...CUSTOMERS];

		const result = filterCustomers(CUSTOMERS, 'ALL', '');

		expect(result).toHaveLength(CUSTOMERS.length);
		expect(result.map((customer) => customer.id)).toEqual(CUSTOMERS.map((customer) => customer.id));
		expect(result).not.toBe(CUSTOMERS);
		expect(CUSTOMERS).toEqual(snapshot);
	});

	it.each(CUSTOMER_STATUSES)('returns all %s customers, in input order', (status) => {
		const expectedIds = CUSTOMERS.filter((customer) => customer.status === status).map(
			(customer) => customer.id
		);

		const result = filterCustomers(CUSTOMERS, status, '');

		expect(result.length).toBeGreaterThan(0);
		expect(result.every((customer) => customer.status === status)).toBe(true);
		expect(result.map((customer) => customer.id)).toEqual(expectedIds);
	});

	it('matches a partial name case-insensitively', () => {
		const result = filterCustomers(CUSTOMERS, 'ALL', 'pÉr');

		expect(result.map((customer) => customer.name)).toEqual(['Juan Pérez']);
	});

	it('matches a partial email case-insensitively', () => {
		const result = filterCustomers(CUSTOMERS, 'ALL', 'EXAMPLE');

		expect(result).toHaveLength(CUSTOMERS.length);
		expect(result.every((customer) => customer.email.includes('example.com'))).toBe(true);
	});

	it('trims the query before matching', () => {
		const padded = filterCustomers(CUSTOMERS, 'ALL', '  juan  ');
		const trimmed = filterCustomers(CUSTOMERS, 'ALL', 'juan');

		expect(padded).toEqual(trimmed);
		expect(padded.map((customer) => customer.name)).toEqual(['Juan Pérez']);
	});

	it('combines the status filter and the query with AND', () => {
		const result = filterCustomers(CUSTOMERS, 'ACTIVE', 'gómez');

		expect(result).toEqual([]);
	});

	it('returns the matching customers when both the status and the query are active', () => {
		const result = filterCustomers(CUSTOMERS, 'ACTIVE', 'CARLOS');

		expect(result.map((customer) => customer.id)).toEqual(['4f0b1f0a-0000-4000-8000-000000000004']);
		expect(result.map((customer) => customer.name)).toEqual(['Carlos Ruiz']);
	});

	it('returns an empty array when nothing matches', () => {
		expect(filterCustomers(CUSTOMERS, 'ALL', 'zzz')).toEqual([]);
	});
});

describe('STATUS_META', () => {
	it('defines the exact label for each status', () => {
		expect(STATUS_META.ACTIVE.label).toBe('Activo');
		expect(STATUS_META.PENDING.label).toBe('Pendiente');
		expect(STATUS_META.BLOCKED.label).toBe('Bloqueado');
	});

	it.each(CUSTOMER_STATUSES)('defines a non-empty badgeClass for %s', (status) => {
		expect(STATUS_META[status].badgeClass.trim().length).toBeGreaterThan(0);
	});

	it.each(CUSTOMER_STATUSES)('defines a non-empty dotClass for %s', (status) => {
		expect(STATUS_META[status].dotClass.trim().length).toBeGreaterThan(0);
	});
});

describe('FILTER_OPTIONS', () => {
	it('lists the filter options with their exact labels, in order', () => {
		expect(FILTER_OPTIONS.map((option) => option.value)).toEqual([
			'ALL',
			'ACTIVE',
			'PENDING',
			'BLOCKED'
		]);
		expect(FILTER_OPTIONS.map((option) => option.label)).toEqual([
			'Todos',
			'Activos',
			'Pendientes',
			'Bloqueados'
		]);
	});
});

describe('summarizeCustomers', () => {
	it('returns all zeros for an empty list', () => {
		expect(summarizeCustomers([])).toEqual({
			total: 0,
			ACTIVE: 0,
			PENDING: 0,
			BLOCKED: 0
		});
	});

	it('counts the total and each status for a mixed list', () => {
		expect(summarizeCustomers(CUSTOMERS)).toEqual({
			total: 4,
			ACTIVE: 2,
			PENDING: 1,
			BLOCKED: 1
		});
	});
});
