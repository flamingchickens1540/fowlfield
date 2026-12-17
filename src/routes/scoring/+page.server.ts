import { newMatch, currentMatch, startPhase, updateMatch, onDeckMatch } from '#lib';
import { getRobots } from '#lib/server/db/index.ts';
import { MatchPhase, RobotType, type MatchData } from '#lib/types.ts';
import { fail, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const robots = await getRobots();
	const botNumbers = robots.filter((r) => r.type == RobotType.Bot).flatMap((r) => r.number);
	const miniBotNumbers = robots.filter((r) => r.type == RobotType.MiniBot).flatMap((r) => r.number);
	return { currentMatch, onDeckMatch, botNumbers, miniBotNumbers, robots };
};

export const actions = {
	updateMatch: async ({ request }) => {
		const data = await request.formData();
		const raw = data.get('match');

		if (typeof raw !== 'string') {
			return fail(400, { message: 'Missing match data' });
		}

		const match = JSON.parse(raw);
		await updateMatch(match);
		startPhase(MatchPhase.PreMatch);
	},
	addMatch: async ({ request }) => {
		const data = await request.formData();
		const raw = data.get('match');

		if (typeof raw !== 'string') {
			return fail(400, { message: 'Missing match data' });
		}

		const match: MatchData = JSON.parse(raw);
		try {
			await newMatch(match);
		} catch (error) {
			console.error(error);
			return fail(409, { message: `Could not add match "${match.key}": key already exists?` });
		}
		startPhase(MatchPhase.PreMatch);
	}
} satisfies Actions;
