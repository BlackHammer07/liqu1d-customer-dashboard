import { CUSTOMER_STATUSES, type Customer, type CustomerStatus } from '#lib/types.js';

export type MockScenario = 'ok' | 'empty' | 'error';

export interface ApiErrorBody {
	detail: string;
	code: string;
}

export interface ValidationIssue {
	type: 'enum';
	loc: ['query', 'status'];
	msg: string;
	input: string;
	ctx: { expected: string };
}

export interface ValidationErrorBody {
	detail: ValidationIssue[];
}

export interface MockResponse {
	status: 200 | 422 | 500;
	body: Customer[] | ApiErrorBody | ValidationErrorBody;
}

const STATUS_ENUM_MESSAGE = "Input should be 'ACTIVE', 'PENDING' or 'BLOCKED'";
const STATUS_ENUM_EXPECTED = "'ACTIVE', 'PENDING' or 'BLOCKED'";

export const MOCK_CUSTOMERS: readonly Customer[] = [
	{
		id: '9c1d2e31-4a5b-4c6d-8e7f-0a1b2c3d4e01',
		name: 'Juan Pérez',
		email: 'juan.perez@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-28T10:15:42.123456Z'
	},
	{
		id: '9c1d2e32-4a5b-4c6d-8e7f-0a1b2c3d4e02',
		name: 'María de los Ángeles González',
		email: 'maria.de.los.angeles.gonzalez@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-27T09:04:11.234567Z'
	},
	{
		id: '9c1d2e33-4a5b-4c6d-8e7f-0a1b2c3d4e03',
		name: 'José Ramírez',
		email: 'jose.ramirez@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-26T18:30:05.345678Z'
	},
	{
		id: '9c1d2e34-4a5b-4c6d-8e7f-0a1b2c3d4e04',
		name: 'Lucía Fernández',
		email: 'lucia.fernandez@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-25T08:45:59.456789Z'
	},
	{
		id: '9c1d2e35-4a5b-4c6d-8e7f-0a1b2c3d4e05',
		name: 'Andrés Muñoz',
		email: 'andres.munoz@example.com',
		status: 'ACTIVE',
		created_at: '2026-11-22T14:12:33.567890Z'
	},
	{
		id: '9c1d2e36-4a5b-4c6d-8e7f-0a1b2c3d4e06',
		name: 'Ana Gómez',
		email: 'ana.gomez@example.com',
		status: 'PENDING',
		created_at: '2026-11-20T16:08:21.678901Z'
	},
	{
		id: '9c1d2e37-4a5b-4c6d-8e7f-0a1b2c3d4e07',
		name: 'Carlos Ruiz',
		email: 'carlos.ruiz@example.com',
		status: 'PENDING',
		created_at: '2026-11-18T11:55:47.789012Z'
	},
	{
		id: '9c1d2e38-4a5b-4c6d-8e7f-0a1b2c3d4e08',
		name: 'Beatriz Hernández',
		email: 'beatriz.hernandez@example.com',
		status: 'PENDING',
		created_at: '2026-11-12T07:30:18.890123Z'
	},
	{
		id: '9c1d2e39-4a5b-4c6d-8e7f-0a1b2c3d4e09',
		name: 'Miguel Ángel Torres',
		email: 'miguel.torres@example.com',
		status: 'PENDING',
		created_at: '2026-11-05T19:44:52.901234Z'
	},
	{
		id: '9c1d2e3a-4a5b-4c6d-8e7f-0a1b2c3d4e10',
		name: 'Sofía Castillo',
		email: 'sofia.castillo@example.com',
		status: 'BLOCKED',
		created_at: '2026-10-30T12:20:09.012345Z'
	},
	{
		id: '9c1d2e3b-4a5b-4c6d-8e7f-0a1b2c3d4e11',
		name: 'Rafael Núñez',
		email: 'rafael.nunez@example.com',
		status: 'BLOCKED',
		created_at: '2026-10-21T15:03:37.123450Z'
	},
	{
		id: '9c1d2e3c-4a5b-4c6d-8e7f-0a1b2c3d4e12',
		name: 'Paula Ibáñez',
		email: 'paula.ibanez@example.com',
		status: 'BLOCKED',
		created_at: '2026-10-14T09:59:58.234560Z'
	}
];

export function delay(ms = 400): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function isCustomerStatus(value: string): value is CustomerStatus {
	return (CUSTOMER_STATUSES as readonly string[]).includes(value);
}

/**
 * Pure mock handler: validates the query parameters, then applies the scenario.
 * Returns copies so callers can never mutate the seed.
 */
export function getMockCustomersResponse(
	scenario: MockScenario,
	statusParams: readonly string[],
	customers: readonly Customer[] = MOCK_CUSTOMERS
): MockResponse {
	let statusFilter: CustomerStatus | undefined;

	if (statusParams.length > 0) {
		// FastAPI takes the last repeated query parameter.
		const value = statusParams[statusParams.length - 1];

		if (!isCustomerStatus(value)) {
			return {
				status: 422,
				body: {
					detail: [
						{
							type: 'enum',
							loc: ['query', 'status'],
							msg: STATUS_ENUM_MESSAGE,
							input: value,
							ctx: { expected: STATUS_ENUM_EXPECTED }
						}
					]
				}
			};
		}

		statusFilter = value;
	}

	if (scenario === 'error') {
		return {
			status: 500,
			body: { detail: 'Internal server error', code: 'INTERNAL_ERROR' }
		};
	}

	if (scenario === 'empty') {
		return { status: 200, body: [] };
	}

	const filtered =
		statusFilter === undefined
			? [...customers]
			: customers.filter((customer) => customer.status === statusFilter);

	// ISO-8601 UTC strings sort lexicographically, preserving microsecond precision.
	const sorted = filtered.sort((a, b) => {
		if (a.created_at !== b.created_at) {
			return a.created_at < b.created_at ? 1 : -1;
		}

		if (a.id !== b.id) {
			return a.id < b.id ? -1 : 1;
		}

		return 0;
	});

	return { status: 200, body: sorted.map((customer) => ({ ...customer })) };
}

export interface UuidValidationIssue {
	type: 'uuid_parsing';
	loc: ['path', 'customer_id'];
	msg: string;
	input: string;
}

export interface UuidValidationErrorBody {
	detail: UuidValidationIssue[];
}

export interface MockCustomerResponse {
	status: 200 | 404 | 422 | 500;
	body: Customer | ApiErrorBody | UuidValidationErrorBody;
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function notFoundBody(): ApiErrorBody {
	return { detail: 'Customer not found', code: 'CUSTOMER_NOT_FOUND' };
}

/**
 * Pure mock handler for `GET /api/customers/{id}`.
 * Validates the UUID first, then applies the scenario. Returns copies.
 */
export function getMockCustomerResponse(
	scenario: MockScenario,
	id: string,
	customers: readonly Customer[] = MOCK_CUSTOMERS
): MockCustomerResponse {
	if (!UUID_PATTERN.test(id)) {
		return {
			status: 422,
			body: {
				detail: [
					{
						type: 'uuid_parsing',
						loc: ['path', 'customer_id'],
						msg: 'Input should be a valid UUID',
						input: id
					}
				]
			}
		};
	}

	if (scenario === 'error') {
		return {
			status: 500,
			body: { detail: 'Internal server error', code: 'INTERNAL_ERROR' }
		};
	}

	if (scenario === 'empty') {
		return { status: 404, body: notFoundBody() };
	}

	const customer = customers.find((candidate) => candidate.id === id.toLowerCase());

	if (!customer) {
		return { status: 404, body: notFoundBody() };
	}

	return { status: 200, body: { ...customer } };
}
