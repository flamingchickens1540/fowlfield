import { currentMatch } from '#lib';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { currentMatch };
};
