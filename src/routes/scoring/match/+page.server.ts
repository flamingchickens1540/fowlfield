import { currentMatch, startPhase, tickTimer, timerMs, toggleTick } from '#lib';
import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { MatchPhase } from '#lib/types.ts';

export const load: PageServerLoad = async () => {
	return { currentMatch, timerMs, tickTimer };
};

export const actions = {
	overridePhase: async ({ request }) => {
		const data = await request.formData();
		const phase = data.get('phase') as MatchPhase;
		startPhase(phase);
	},
	toggleTimer: async ({ request }) => {
		const data = await request.formData();
		const timerState = data.get('state');
		if (timerState == 'true') await toggleTick(true);
		if (timerState == 'false') await toggleTick(false);
	}
} satisfies Actions;
