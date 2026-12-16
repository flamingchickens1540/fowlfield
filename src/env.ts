import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	ADMIN_PASSWORD: { description: 'The password used to access the site' },
	EVENT_KEY: { description: 'The Blue Alliance event key (e.g. 2026orbb).' },
	TBA_AUTH_ID: { description: 'The Blue Alliance webhook/API auth ID.' },
	TBA_AUTH_SECRET: { description: 'The Blue Alliance webhook/API auth secret.' }
});
