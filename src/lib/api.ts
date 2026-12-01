import { CUSTOMER_STATUSES, type Customer } from '#lib/types.js';

export type ApiErrorKind = 'network' | 'http' | 'invalid_response';

const MSG_NETWORK = 'No se pudo conectar con el servidor.';
const MSG_NOT_FOUND = 'El recurso solicitado no existe.';
const MSG_INVALID_REQUEST = 'La solicitud no es válida.';
const MSG_SERVER_ERROR = 'El servidor no pudo procesar la solicitud.';
const MSG_INVALID_RESPONSE = 'La respuesta del servidor no es válida.';

export class ApiError extends Error {
	readonly kind: ApiErrorKind;
	readonly status: number;

	constructor(kind: ApiErrorKind, status: number, message: string) {
		super(message);
		this.name = 'ApiError';
		this.kind = kind;
		this.status = status;
	}
}

function messageForStatus(status: number): string {
	if (status === 404) {
		return MSG_NOT_FOUND;
	}

	if (status === 422) {
		return MSG_INVALID_REQUEST;
	}

	if (status >= 500 && status <= 599) {
		return MSG_SERVER_ERROR;
	}

	return `Error inesperado del servidor (HTTP ${status}).`;
}

/**
 * Runtime shape check for the API payload.
 * Accepts extra properties and does not validate UUID, email or date formats.
 */
export function isCustomer(value: unknown): value is Customer {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return false;
	}

	const candidate = value as Record<string, unknown>;

	return (
		typeof candidate.id === 'string' &&
		typeof candidate.name === 'string' &&
		typeof candidate.email === 'string' &&
		typeof candidate.status === 'string' &&
		(CUSTOMER_STATUSES as readonly string[]).includes(candidate.status) &&
		typeof candidate.created_at === 'string'
	);
}

/**
 * Performs a GET request and normalizes network, HTTP and JSON errors.
 * Returns the real HTTP status so callers can report `invalid_response` accurately.
 */
async function requestJson(
	url: string,
	fetchFn: typeof fetch
): Promise<{ status: number; data: unknown }> {
	let response: Response;

	try {
		response = await fetchFn(url, {
			headers: { Accept: 'application/json' }
		});
	} catch {
		throw new ApiError('network', 0, MSG_NETWORK);
	}

	if (!response.ok) {
		// The backend `detail` is in English: never read or show it.
		throw new ApiError('http', response.status, messageForStatus(response.status));
	}

	let data: unknown;

	try {
		data = await response.json();
	} catch {
		throw new ApiError('invalid_response', response.status, MSG_INVALID_RESPONSE);
	}

	return { status: response.status, data };
}

/**
 * Fetches the customer list from `${baseUrl}/customers`.
 * Base URL and fetch are injected, so this module never imports SvelteKit.
 */
export async function listCustomers(
	baseUrl: string,
	fetchFn: typeof fetch = fetch
): Promise<Customer[]> {
	const { status, data } = await requestJson(`${baseUrl}/customers`, fetchFn);

	if (!Array.isArray(data) || !data.every(isCustomer)) {
		throw new ApiError('invalid_response', status, MSG_INVALID_RESPONSE);
	}

	return data;
}

/**
 * Fetches a single customer from `${baseUrl}/customers/{id}`.
 */
export async function getCustomer(
	baseUrl: string,
	id: string,
	fetchFn: typeof fetch = fetch
): Promise<Customer> {
	const { status, data } = await requestJson(
		`${baseUrl}/customers/${encodeURIComponent(id)}`,
		fetchFn
	);

	if (!isCustomer(data)) {
		throw new ApiError('invalid_response', status, MSG_INVALID_RESPONSE);
	}

	return data;
}
