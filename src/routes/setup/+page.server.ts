import { getRobots, newRobot, removeRobot, updateRobot } from '#lib/server/db/index.ts';
import { fail } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { Actions } from './$types';
import { Card, RobotType } from '#lib/types.ts';

export const load: PageServerLoad = async () => {
	return { robots: await getRobots() };
};

export const actions = {
	new: async ({ request }) => {
		const data = await request.formData();
		const number = data.get('Number')?.toString();
		const name = data.get('Name')?.toString();
		const type = Number(data.get('type')) as RobotType;
		if (!number || !name) return fail(400, { error: 'Missing data' });
		try {
			await newRobot({
				number,
				name,
				type,
				card: Card.None,
				RP: 0,
				allianceNumber: 0
			});
		} catch (error) {
			console.error(error);
			if (error instanceof Error) {
				return fail(500, { error: error.message });
			}
			return fail(500, { error: 'Unknown error' });
		}
	},
	remove: async ({ request }) => {
		const data = await request.formData();
		const number = data.get('Number')?.toString();
		if (!number) {
			console.error('Impossible invalid robot number');
			return fail(400, 'Invalid Robot number');
		}
		await removeRobot(number);
	},
	toggleType: async ({ request }) => {
		const form = await request.formData();
		const number = form.get('number')?.toString();
		const updateThing = form.get('update')?.toString();
		const robot = (await getRobots()).find((r) => r.number == number);
		if (!robot) {
			console.error('Impossible invalid robot number');
			return fail(400, 'Invalid Robot number');
		}
		if (updateThing == 'type') {
			if (robot.type == RobotType.Bot) robot.type = RobotType.MiniBot;
			else if (robot.type == RobotType.MiniBot) robot.type = RobotType.Bot;
		} else if (updateThing == 'card') {
			if (robot.card == Card.None) robot.card = Card.Yellow;
			else if (robot.card == Card.Yellow) robot.card = Card.Red;
			else if (robot.card == Card.Red) robot.card = Card.None;
		} else {
			console.error('Impossible update type');
			return fail(400, 'Invalid update type');
		}
		await updateRobot(robot);
	}
} satisfies Actions;
