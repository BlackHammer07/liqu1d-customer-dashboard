import { error } from '@sveltejs/kit';
import { PUBLIC_API_BASE_URL } from '$app/env/public';
import { ApiError, getCustomer } from '#lib/api.js';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	try {
		return { customer: await getCustomer(PUBLIC_API_BASE_URL, params.id, fetch) };
	} catch (e) {
		if (e instanceof ApiError && e.kind === 'http' && (e.status === 404 || e.status === 422)) {
			error(404, 'Cliente no encontrado');
		}

		error(
			500,
			e instanceof ApiError ? e.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.'
		);
	}
};
