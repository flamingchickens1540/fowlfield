import { currentMatch, tickTimer, timerMs } from '#lib';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return {
		match: currentMatch,
		timerMs,
		tickTimer
	};
};
