import { currentMatch, updateMatch } from '#lib';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Card, Cone, RobotType, type MatchData } from '#lib/types.ts';
import { getRobots, updateRobot } from '#lib/server/db/index.ts';

export const load: PageServerLoad = async () => {
	return { match: currentMatch };
};

export const actions = {
	updateStack: async ({ request }) => {
		const data = await request.formData();
		const raw = data.get('cones')?.toString();
		const posRaw = data.get('pos')?.toString() ?? '';

		// regex, not Number(): Number('') and Number(' ') are 0 and would silently edit stack 0
		if (typeof raw !== 'string' || !/^[0-8]$/.test(posRaw)) {
			return fail(400, { message: 'Missing match data' });
		}
		const pos = Number(posRaw);

		const cones: Cone[] = JSON.parse(raw);
		const fieldData = currentMatch.fieldData;
		fieldData[pos].cones = cones;
		fieldData[pos].bonusActive = cones.includes(Cone.Bonus);
		await updateMatch({
			...currentMatch,
			fieldData
		});
	},
	finalUpdates: async ({ request }) => {
		const data = await request.formData();
		const matchCopy: MatchData = { ...currentMatch };
		const redAuto = data.get('redAuto')?.toString();
		const blueAuto = data.get('blueAuto')?.toString();
		const redPenalty = data.get('redPenalty')?.toString();
		const bluePenalty = data.get('bluePenalty')?.toString();
		if (!redAuto || !blueAuto || !redPenalty || !bluePenalty)
			return fail(400, { message: 'missing data' });
		matchCopy.redScore.auto = Number(redAuto);
		matchCopy.blueScore.auto = Number(blueAuto);
		matchCopy.redScore.penalty = Number(redPenalty);
		matchCopy.blueScore.penalty = Number(bluePenalty);
		matchCopy.refVerified = true;
		await updateMatch(matchCopy);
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
