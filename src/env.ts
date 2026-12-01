import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_API_BASE_URL: {
		public: true,
		description:
			'Base URL of the customers API: /api (internal mock) or http://localhost:8000 (real backend)',
		schema: (value): string => (value || '/api').replace(/\/+$/, '')
	},
	MOCK_SCENARIO: {
		description: 'Mock API scenario: ok | empty | error',
		schema: (value): 'ok' | 'empty' | 'error' =>
			value === 'empty' || value === 'error' ? value : 'ok'
	}
});
