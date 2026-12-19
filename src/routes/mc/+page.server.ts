import { currentMatch, onDeckMatch } from '#lib';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { onDeckMatch, currentMatch };
};
