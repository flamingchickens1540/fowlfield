import { currentMatch, tickTimer, timerMs } from '#lib';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.watchingTeam) redirect(303, '/ref/setup');
	return {
		robot: locals.watchingTeam,
		match: currentMatch,
		timerMs,
		tickTimer
	};
};
