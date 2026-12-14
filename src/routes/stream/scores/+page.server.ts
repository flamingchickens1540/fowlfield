import { currentMatch } from '#lib';
import { getRobots } from '#lib/server/db/index.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { currentMatch, robots: await getRobots() };
};
