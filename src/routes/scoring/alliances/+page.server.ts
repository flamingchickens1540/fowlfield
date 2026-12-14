import { getRobots, updateRobots } from '#lib/server/db/index.ts';
import { fail, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { robots: await getRobots() };
};

export const actions = {
	updateRobots: async ({ request }) => {
		const data = await request.formData();
		let robots: unknown;
		try {
			robots = JSON.parse(String(data.get('robots')));
		} catch {
			return fail(400, { message: 'Invalid robots data' });
		}
		if (!Array.isArray(robots)) return fail(400, { message: 'Invalid robots data' });
		await updateRobots(robots);
	}
} satisfies Actions;
