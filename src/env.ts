import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	MOCK_SCENARIO: {
		description: 'Mock API scenario: ok | empty | error',
		schema: (value): 'ok' | 'empty' | 'error' =>
			value === 'empty' || value === 'error' ? value : 'ok'
	}
});
