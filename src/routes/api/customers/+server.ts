import { json } from '@sveltejs/kit';
import { MOCK_SCENARIO } from '$app/env/private';
import { delay, getMockCustomersResponse } from '#lib/server/mock-customers.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	await delay();

	const { status, body } = getMockCustomersResponse(
		MOCK_SCENARIO,
		url.searchParams.getAll('status')
	);

	return json(body, { status });
};
