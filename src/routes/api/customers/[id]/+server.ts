import { json } from '@sveltejs/kit';
import { MOCK_SCENARIO } from '$app/env/private';
import { delay, getMockCustomerResponse } from '#lib/server/mock-customers.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	await delay();

	const { status, body } = getMockCustomerResponse(MOCK_SCENARIO, params.id);

	return json(body, { status });
};
