import { fail, redirect, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { currentMatch } from '#lib';
import { resolve } from '$app/paths';
import { getRobots } from '#lib/server/db/index.ts';

export const load: PageServerLoad = async () => {
	return { match: currentMatch };
};

export const actions = {
	choseRobot: async ({ request, cookies }) => {
		const data = await request.formData();
		const number = data.get('robot')?.toString();
		if (!number) return fail(400, { message: 'No team selected' });
		if (number == 'mini') return redirect(303, resolve('/ref/match/minibot'));
		const robot = (await getRobots()).find((r) => r.number === number);
		if (!robot) return fail(400, { message: 'Invalid robot number' });
		cookies.set('watchingRobot', robot.number);
		return redirect(303, resolve('/ref/match'));
	}
} satisfies Actions;
