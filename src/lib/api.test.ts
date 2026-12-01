import { describe, expect, it, vi } from 'vitest';
import { ApiError, getCustomer, isCustomer, listCustomers } from '#lib/api.js';
import type { Customer } from '#lib/types.js';

const BASE_URL = 'http://api.test';

const JUAN: Customer = {
	id: '9c1d2e31-4a5b-4c6d-8e7f-0a1b2c3d4e01',
	name: 'Juan Pérez',
	email: 'juan.perez@example.com',
	status: 'ACTIVE',
	created_at: '2026-11-28T10:15:42.123456Z'
};

const ANA: Customer = {
	id: '9c1d2e36-4a5b-4c6d-8e7f-0a1b2c3d4e06',
	name: 'Ana Gómez',
	email: 'ana.gomez@example.com',
	status: 'PENDING',
	created_at: '2026-11-20T16:08:21.678901Z'
};

const INVALID_CUSTOMERS: ReadonlyArray<readonly [string, unknown]> = [
	[
		'missing id',
		{ name: JUAN.name, email: JUAN.email, status: JUAN.status, created_at: JUAN.created_at }
	],
	[
		'missing name',
		{ id: JUAN.id, email: JUAN.email, status: JUAN.status, created_at: JUAN.created_at }
	],
	[
		'missing email',
		{ id: JUAN.id, name: JUAN.name, status: JUAN.status, created_at: JUAN.created_at }
	],
	[
		'missing status',
		{ id: JUAN.id, name: JUAN.name, email: JUAN.email, created_at: JUAN.created_at }
	],
	['missing created_at', { id: JUAN.id, name: JUAN.name, email: JUAN.email, status: JUAN.status }],
	['id is numeric', { ...JUAN, id: 42 }],
	['name is not a string', { ...JUAN, name: false }],
	['email is not a string', { ...JUAN, email: 42 }],
	['status is lowercase', { ...JUAN, status: 'active' }],
	['status is unknown', { ...JUAN, status: 'ARCHIVED' }],
	['created_at is not a string', { ...JUAN, created_at: 42 }],
	['null', null],
	['a string', 'customer'],
	['a number', 42],
	['an array', [JUAN]]
];

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), { status });
}

function requestUrl(input: RequestInfo | URL): string {
	if (typeof input === 'string') {
		return input;
	}

	return input instanceof URL ? input.toString() : input.url;
}

async function captureError(promise: Promise<unknown>): Promise<ApiError> {
	try {
		await promise;
	} catch (error) {
		if (error instanceof ApiError) {
			return error;
		}

		throw error;
	}

	throw new Error('Expected the promise to reject with an ApiError');
}

describe('listCustomers request', () => {
	it('calls {baseUrl}/customers with an Accept: application/json header', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([JUAN]));

		await listCustomers(BASE_URL, fetchFn);

		expect(fetchFn).toHaveBeenCalledTimes(1);
		const [input, init] = fetchFn.mock.calls[0];
		expect(requestUrl(input)).toBe('http://api.test/customers');
		expect(init?.headers).toEqual({ Accept: 'application/json' });
	});

	it('requests exactly /api/customers for the mock base URL', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));

		await listCustomers('/api', fetchFn);

		expect(requestUrl(fetchFn.mock.calls[0][0])).toBe('/api/customers');
	});
});

describe('listCustomers — successful responses', () => {
	it('returns the two customers of a 200 response unchanged', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([JUAN, ANA]));

		await expect(listCustomers(BASE_URL, fetchFn)).resolves.toEqual([JUAN, ANA]);
	});

	it('accepts an empty array', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));

		await expect(listCustomers(BASE_URL, fetchFn)).resolves.toEqual([]);
	});

	it('accepts customers with extra properties', async () => {
		const withPhone = { ...JUAN, phone: '+52 55 1234 5678' };
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([withPhone]));

		const customers = await listCustomers(BASE_URL, fetchFn);

		expect(customers).toHaveLength(1);
		expect(customers[0]).toMatchObject(JUAN);
	});
});

describe('listCustomers — network failures', () => {
	it('maps a rejected fetch to a network ApiError with status 0', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('fetch failed'));

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error).toBeInstanceOf(ApiError);
		expect(error.kind).toBe('network');
		expect(error.status).toBe(0);
		expect(error.message).toBe('No se pudo conectar con el servidor.');
		expect(error.name).toBe('ApiError');
	});
});

describe('listCustomers — HTTP errors', () => {
	const httpCases: ReadonlyArray<readonly [number, string]> = [
		[404, 'El recurso solicitado no existe.'],
		[422, 'La solicitud no es válida.'],
		[500, 'El servidor no pudo procesar la solicitud.'],
		[503, 'El servidor no pudo procesar la solicitud.'],
		[418, 'Error inesperado del servidor (HTTP 418).']
	];

	it.each(httpCases)(
		'maps HTTP %i to an http ApiError with the Spanish message',
		async (status, message) => {
			const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status }));

			const error = await captureError(listCustomers(BASE_URL, fetchFn));

			expect(error).toBeInstanceOf(ApiError);
			expect(error.kind).toBe('http');
			expect(error.status).toBe(status);
			expect(error.message).toBe(message);
		}
	);

	it('never exposes the English backend detail on a 404', async () => {
		const fetchFn = vi
			.fn<typeof fetch>()
			.mockResolvedValue(
				jsonResponse({ detail: 'Customer not found', code: 'CUSTOMER_NOT_FOUND' }, 404)
			);

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error.message).toBe('El recurso solicitado no existe.');
		expect(error.message).not.toContain('Customer not found');
	});

	it('keeps a 500 with a non-JSON body as an http ApiError', async () => {
		const fetchFn = vi
			.fn<typeof fetch>()
			.mockResolvedValue(new Response('<html>Server error</html>', { status: 500 }));

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error.kind).toBe('http');
		expect(error.status).toBe(500);
		expect(error.message).toBe('El servidor no pudo procesar la solicitud.');
	});
});

describe('listCustomers — invalid responses', () => {
	it('rejects a 200 whose body is not JSON', async () => {
		const fetchFn = vi
			.fn<typeof fetch>()
			.mockResolvedValue(new Response('<html>', { status: 200 }));

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error).toBeInstanceOf(ApiError);
		expect(error.kind).toBe('invalid_response');
		expect(error.status).toBe(200);
		expect(error.message).toBe('La respuesta del servidor no es válida.');
	});

	it.each([
		['an object', { detail: 'x' }],
		['null', null]
	] as ReadonlyArray<readonly [string, unknown]>)(
		'rejects a 200 whose body is %s',
		(_label, body) => {
			const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(body));

			return captureError(listCustomers(BASE_URL, fetchFn)).then((error) => {
				expect(error.kind).toBe('invalid_response');
				expect(error.status).toBe(200);
				expect(error.message).toBe('La respuesta del servidor no es válida.');
			});
		}
	);

	it.each(INVALID_CUSTOMERS)(
		'rejects a 200 containing a customer with %s',
		async (_label, invalidCustomer) => {
			const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([invalidCustomer]));

			const error = await captureError(listCustomers(BASE_URL, fetchFn));

			expect(error.kind).toBe('invalid_response');
			expect(error.status).toBe(200);
			expect(error.message).toBe('La respuesta del servidor no es válida.');
		}
	);

	it('rejects the whole list when one element is invalid', async () => {
		const invalid = { ...ANA, email: 42 };
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([JUAN, invalid]));

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error.kind).toBe('invalid_response');
		expect(error.status).toBe(200);
	});
});

describe('isCustomer', () => {
	it('accepts a valid customer', () => {
		expect(isCustomer(JUAN)).toBe(true);
	});

	it('accepts a valid customer with extra properties', () => {
		expect(isCustomer({ ...JUAN, phone: '+52 55 1234 5678' })).toBe(true);
	});

	it.each(INVALID_CUSTOMERS)('rejects a value with %s', (_label, value) => {
		expect(isCustomer(value)).toBe(false);
	});
});

describe('getCustomer', () => {
	it('calls {baseUrl}/customers/{id} with an Accept: application/json header', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(JUAN));

		await getCustomer(BASE_URL, JUAN.id, fetchFn);

		expect(fetchFn).toHaveBeenCalledTimes(1);
		const [input, init] = fetchFn.mock.calls[0];
		expect(requestUrl(input)).toBe(`http://api.test/customers/${JUAN.id}`);
		expect(init?.headers).toEqual({ Accept: 'application/json' });
	});

	it('encodes the id in the URL', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(JUAN));

		await getCustomer(BASE_URL, 'a/b', fetchFn);

		expect(requestUrl(fetchFn.mock.calls[0][0])).toBe('http://api.test/customers/a%2Fb');
	});

	it('returns a valid customer', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(JUAN));

		await expect(getCustomer(BASE_URL, JUAN.id, fetchFn)).resolves.toEqual(JUAN);
	});

	it('accepts a customer with extra properties', async () => {
		const withPhone = { ...ANA, phone: '+52 55 1234 5678' };
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(withPhone));

		const customer = await getCustomer(BASE_URL, ANA.id, fetchFn);

		expect(customer).toMatchObject(ANA);
	});

	it.each([
		['an array', [JUAN]],
		['an invalid shape', { ...JUAN, name: 42 }],
		['an invalid status', { ...JUAN, status: 'active' }]
	] as ReadonlyArray<readonly [string, unknown]>)(
		'rejects a 200 whose body is %s',
		async (_label, body) => {
			const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(body));

			const error = await captureError(getCustomer(BASE_URL, JUAN.id, fetchFn));

			expect(error.kind).toBe('invalid_response');
			expect(error.status).toBe(200);
			expect(error.message).toBe('La respuesta del servidor no es válida.');
		}
	);

	it('rejects a 200 whose body is not JSON', async () => {
		const fetchFn = vi
			.fn<typeof fetch>()
			.mockResolvedValue(new Response('<html>', { status: 200 }));

		const error = await captureError(getCustomer(BASE_URL, JUAN.id, fetchFn));

		expect(error.kind).toBe('invalid_response');
		expect(error.status).toBe(200);
	});

	it('keeps the real status of an invalid 2xx response', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ...JUAN, id: 7 }, 203));

		const error = await captureError(getCustomer(BASE_URL, JUAN.id, fetchFn));

		expect(error.kind).toBe('invalid_response');
		expect(error.status).toBe(203);
	});

	it('maps a rejected fetch to a network ApiError with status 0', async () => {
		const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('fetch failed'));

		const error = await captureError(getCustomer(BASE_URL, JUAN.id, fetchFn));

		expect(error.kind).toBe('network');
		expect(error.status).toBe(0);
		expect(error.message).toBe('No se pudo conectar con el servidor.');
	});

	const httpCases: ReadonlyArray<readonly [number, string]> = [
		[404, 'El recurso solicitado no existe.'],
		[422, 'La solicitud no es válida.'],
		[500, 'El servidor no pudo procesar la solicitud.']
	];

	it.each(httpCases)('maps HTTP %i to an http ApiError', async (status, message) => {
		const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status }));

		const error = await captureError(getCustomer(BASE_URL, JUAN.id, fetchFn));

		expect(error.kind).toBe('http');
		expect(error.status).toBe(status);
		expect(error.message).toBe(message);
	});
});

describe('listCustomers — invalid 2xx status', () => {
	it('keeps the real status of an invalid 203 response', async () => {
		const fetchFn = vi
			.fn<typeof fetch>()
			.mockResolvedValue(jsonResponse([{ ...JUAN, email: 42 }], 203));

		const error = await captureError(listCustomers(BASE_URL, fetchFn));

		expect(error.kind).toBe('invalid_response');
		expect(error.status).toBe(203);
	});
});
