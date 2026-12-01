import { describe, expect, it } from 'vitest';
import {
	MOCK_CUSTOMERS,
	getMockCustomerResponse,
	getMockCustomersResponse,
	type MockCustomerResponse,
	type MockResponse,
	type MockScenario
} from '#lib/server/mock-customers.js';
import { CUSTOMER_STATUSES, type Customer } from '#lib/types.js';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;

function expectCustomers(response: MockResponse): Customer[] {
	expect(response.status).toBe(200);

	if (!Array.isArray(response.body)) {
		throw new Error('Expected the response body to be a customer array');
	}

	return response.body;
}

function expectedIdsFor(status: string): string[] {
	return MOCK_CUSTOMERS.filter((customer) => customer.status === status).map(
		(customer) => customer.id
	);
}

describe('MOCK_CUSTOMERS seed', () => {
	it('contains 12 customers with exactly the contract fields', () => {
		expect(MOCK_CUSTOMERS).toHaveLength(12);

		for (const customer of MOCK_CUSTOMERS) {
			expect(Object.keys(customer).sort()).toEqual(['created_at', 'email', 'id', 'name', 'status']);
		}
	});

	it('uses unique UUID v4 ids', () => {
		for (const customer of MOCK_CUSTOMERS) {
			expect(customer.id).toMatch(UUID_V4);
		}

		expect(new Set(MOCK_CUSTOMERS.map((customer) => customer.id)).size).toBe(MOCK_CUSTOMERS.length);
	});

	it('uses unique lowercase @example.com emails, including one long address', () => {
		for (const customer of MOCK_CUSTOMERS) {
			expect(customer.email).toBe(customer.email.toLowerCase());
			expect(customer.email.endsWith('@example.com')).toBe(true);
		}

		expect(new Set(MOCK_CUSTOMERS.map((customer) => customer.email)).size).toBe(
			MOCK_CUSTOMERS.length
		);
		expect(MOCK_CUSTOMERS.some((customer) => customer.email.length >= 40)).toBe(true);
	});

	it('covers the three statuses with the contracted distribution', () => {
		for (const customer of MOCK_CUSTOMERS) {
			expect(CUSTOMER_STATUSES).toContain(customer.status);
		}

		for (const status of CUSTOMER_STATUSES) {
			expect(MOCK_CUSTOMERS.some((customer) => customer.status === status)).toBe(true);
		}

		expect(expectedIdsFor('ACTIVE')).toHaveLength(5);
		expect(expectedIdsFor('PENDING')).toHaveLength(4);
		expect(expectedIdsFor('BLOCKED')).toHaveLength(3);
	});

	it('uses distinct microsecond timestamps in the backend format', () => {
		for (const customer of MOCK_CUSTOMERS) {
			expect(customer.created_at).toMatch(TIMESTAMP);
		}

		expect(new Set(MOCK_CUSTOMERS.map((customer) => customer.created_at)).size).toBe(
			MOCK_CUSTOMERS.length
		);
	});

	it('includes at least one non-ASCII name', () => {
		expect(MOCK_CUSTOMERS.some((customer) => /[^\x20-\x7e]/.test(customer.name))).toBe(true);
	});
});

describe('getMockCustomersResponse — ok', () => {
	it('returns all 12 customers sorted by created_at desc', () => {
		const body = expectCustomers(getMockCustomersResponse('ok', []));

		expect(body).toHaveLength(12);
		expect(body.map((customer) => customer.created_at)).toEqual(
			MOCK_CUSTOMERS.map((customer) => customer.created_at)
				.sort()
				.reverse()
		);
	});

	it('breaks created_at ties by id ascending', () => {
		const tie = '2026-11-01T00:00:00.000000Z';
		const injected: readonly Customer[] = [
			{
				id: 'ffffffff-0000-4000-8000-000000000002',
				name: 'Segundo',
				email: 'segundo@example.com',
				status: 'ACTIVE',
				created_at: tie
			},
			{
				id: '00000000-0000-4000-8000-000000000001',
				name: 'Primero',
				email: 'primero@example.com',
				status: 'ACTIVE',
				created_at: tie
			}
		];

		const body = expectCustomers(getMockCustomersResponse('ok', [], injected));

		expect(body.map((customer) => customer.id)).toEqual([
			'00000000-0000-4000-8000-000000000001',
			'ffffffff-0000-4000-8000-000000000002'
		]);
	});

	it('sorts injected customers by created_at desc with microsecond precision', () => {
		const injected: readonly Customer[] = [
			{
				id: '00000000-0000-4000-8000-000000000001',
				name: 'Cliente A',
				email: 'cliente.a@example.com',
				status: 'ACTIVE',
				created_at: '2026-11-01T10:00:00.000001Z'
			},
			{
				id: 'aaaaaaaa-0000-4000-8000-000000000002',
				name: 'Cliente B',
				email: 'cliente.b@example.com',
				status: 'ACTIVE',
				created_at: '2026-11-01T10:00:00.000002Z'
			},
			{
				id: 'ffffffff-0000-4000-8000-000000000003',
				name: 'Cliente C',
				email: 'cliente.c@example.com',
				status: 'ACTIVE',
				created_at: '2026-11-02T10:00:00.000000Z'
			},
			{
				id: '11111111-0000-4000-8000-000000000004',
				name: 'Cliente D',
				email: 'cliente.d@example.com',
				status: 'ACTIVE',
				created_at: '2026-10-30T10:00:00.000000Z'
			}
		];
		const snapshot = structuredClone(injected);

		const body = expectCustomers(getMockCustomersResponse('ok', [], injected));

		// Sorting by id would give A, D, B, C; millisecond precision would put A before B.
		expect(body.map((customer) => customer.id)).toEqual([
			'ffffffff-0000-4000-8000-000000000003',
			'aaaaaaaa-0000-4000-8000-000000000002',
			'00000000-0000-4000-8000-000000000001',
			'11111111-0000-4000-8000-000000000004'
		]);
		expect(injected).toEqual(snapshot);
	});

	it('returns exactly the ACTIVE customers in sorted order', () => {
		const body = expectCustomers(getMockCustomersResponse('ok', ['ACTIVE']));

		expect(body).toHaveLength(5);
		expect(body.every((customer) => customer.status === 'ACTIVE')).toBe(true);
		expect(body.map((customer) => customer.id)).toEqual(expectedIdsFor('ACTIVE'));
	});

	it('counts the last repeated status parameter', () => {
		const body = expectCustomers(getMockCustomersResponse('ok', ['ACTIVE', 'BLOCKED']));

		expect(body).toHaveLength(3);
		expect(body.every((customer) => customer.status === 'BLOCKED')).toBe(true);
		expect(body.map((customer) => customer.id)).toEqual(expectedIdsFor('BLOCKED'));
	});
});

describe('getMockCustomersResponse — invalid status', () => {
	const expectedBody = {
		detail: [
			{
				type: 'enum',
				loc: ['query', 'status'],
				msg: "Input should be 'ACTIVE', 'PENDING' or 'BLOCKED'",
				input: 'FOO',
				ctx: { expected: "'ACTIVE', 'PENDING' or 'BLOCKED'" }
			}
		]
	};

	it.each([[''], ['active'], ['FOO'], ['ACTIVE', 'FOO']])(
		'returns 422 for the parameters %j',
		(...statusParams: string[]) => {
			const last = statusParams[statusParams.length - 1];
			const response = getMockCustomersResponse('ok', statusParams);

			expect(response.status).toBe(422);
			expect(response.body).toEqual({
				...expectedBody,
				detail: [{ ...expectedBody.detail[0], input: last }]
			});
		}
	);

	it('validates the parameters before the error scenario', () => {
		const response = getMockCustomersResponse('error', ['FOO']);

		expect(response.status).toBe(422);
		expect(response.body).toEqual(expectedBody);
	});

	it('validates the parameters before the empty scenario', () => {
		const response = getMockCustomersResponse('empty', ['FOO']);

		expect(response.status).toBe(422);
		expect(response.body).toEqual(expectedBody);
	});
});

describe('getMockCustomersResponse — empty', () => {
	it('returns 200 with an empty array without status', () => {
		expect(expectCustomers(getMockCustomersResponse('empty', []))).toEqual([]);
	});

	it('returns 200 with an empty array with a valid status', () => {
		expect(expectCustomers(getMockCustomersResponse('empty', ['ACTIVE']))).toEqual([]);
	});
});

describe('getMockCustomersResponse — error', () => {
	const expectedBody = { detail: 'Internal server error', code: 'INTERNAL_ERROR' };

	it('returns 500 with the contract error body without status', () => {
		const response = getMockCustomersResponse('error', []);

		expect(response.status).toBe(500);
		expect(response.body).toEqual(expectedBody);
	});

	it('returns 500 with the contract error body with a valid status', () => {
		const response = getMockCustomersResponse('error', ['ACTIVE']);

		expect(response.status).toBe(500);
		expect(response.body).toEqual(expectedBody);
	});
});

describe('getMockCustomersResponse — immutability', () => {
	it('returns copies that cannot alter later calls or the seed', () => {
		const first = expectCustomers(getMockCustomersResponse('ok', []));
		const seedName = MOCK_CUSTOMERS[0].name;

		first[0].name = 'Mutated';

		const second = expectCustomers(getMockCustomersResponse('ok', []));

		expect(second[0].name).toBe(seedName);
		expect(MOCK_CUSTOMERS[0].name).toBe(seedName);
	});

	it('accepts every scenario value', () => {
		const scenarios: readonly MockScenario[] = ['ok', 'empty', 'error'];

		for (const scenario of scenarios) {
			expect(getMockCustomersResponse(scenario, []).status).toBeGreaterThanOrEqual(200);
		}
	});
});

const EXISTING_ID = '9c1d2e31-4a5b-4c6d-8e7f-0a1b2c3d4e01';
const MISSING_ID = '00000000-0000-4000-8000-000000000000';

const NOT_FOUND_BODY = { detail: 'Customer not found', code: 'CUSTOMER_NOT_FOUND' };

function uuidErrorBody(input: string): unknown {
	return {
		detail: [
			{
				type: 'uuid_parsing',
				loc: ['path', 'customer_id'],
				msg: 'Input should be a valid UUID',
				input
			}
		]
	};
}

function bodyOf(response: MockCustomerResponse): unknown {
	return response.body;
}

describe('getMockCustomerResponse', () => {
	it('returns the requested customer with a 200 status', () => {
		const response = getMockCustomerResponse('ok', EXISTING_ID);

		expect(response.status).toBe(200);
		expect(bodyOf(response)).toEqual(MOCK_CUSTOMERS[0]);
	});

	it('returns a copy that cannot mutate the seed', () => {
		const response = getMockCustomerResponse('ok', EXISTING_ID);

		if (!('name' in response.body)) {
			throw new Error('Expected a customer body');
		}

		response.body.name = 'Mutated';

		expect(MOCK_CUSTOMERS[0].name).toBe('Juan Pérez');
	});

	it('finds the customer with an uppercase id', () => {
		const response = getMockCustomerResponse('ok', EXISTING_ID.toUpperCase());

		expect(response.status).toBe(200);
		expect(bodyOf(response)).toMatchObject({ id: EXISTING_ID });
	});

	it('returns 404 with the contract body for a missing UUID', () => {
		const response = getMockCustomerResponse('ok', MISSING_ID);

		expect(response.status).toBe(404);
		expect(bodyOf(response)).toEqual(NOT_FOUND_BODY);
	});

	it.each([
		['', 'empty id'],
		['abc', 'non UUID']
	])('returns the exact 422 body for %s in every scenario', (id) => {
		for (const scenario of ['ok', 'error', 'empty'] as const) {
			const response = getMockCustomerResponse(scenario, id);

			expect(response.status).toBe(422);
			expect(bodyOf(response)).toEqual(uuidErrorBody(id));
		}
	});

	it('returns 500 for the error scenario', () => {
		const response = getMockCustomerResponse('error', EXISTING_ID);

		expect(response.status).toBe(500);
		expect(bodyOf(response)).toEqual({
			detail: 'Internal server error',
			code: 'INTERNAL_ERROR'
		});
	});

	it('returns 404 for the empty scenario', () => {
		const response = getMockCustomerResponse('empty', EXISTING_ID);

		expect(response.status).toBe(404);
		expect(bodyOf(response)).toEqual(NOT_FOUND_BODY);
	});
});
