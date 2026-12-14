// See https://svelte.dev/docs/kit/types#app.d.ts

import type { Robot } from '#lib/types.ts';

// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			isAdmin: boolean;
			watchingTeam: Robot;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
