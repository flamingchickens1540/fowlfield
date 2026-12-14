import { currentMatch, updateMatch } from '#lib';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Cone, type MatchData } from '#lib/types.ts';

export const load: PageServerLoad = async () => {
	return { match: currentMatch };
};

export const actions = {
	updateStack: async ({ request }) => {
		const data = await request.formData();
		const raw = data.get('cones')?.toString();
		const pos = Number(data.get('pos')?.toString());

		if (typeof raw !== 'string' || !pos) {
			return fail(400, { message: 'Missing match data' });
		}

		const cones: Cone[] = JSON.parse(raw);
		const fieldData = currentMatch.fieldData;
		fieldData[pos].cones = cones;
		fieldData[pos].bonusActive = fieldData[pos - 1].cones.includes(Cone.Bonus);
		updateMatch({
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
			throw fail(400, { message: 'missing data' });
		matchCopy.redScore.auto = Number(redAuto);
		matchCopy.blueScore.auto = Number(bluePenalty);
		matchCopy.redScore.penalty = Number(redPenalty);
		matchCopy.blueScore.penalty = Number(bluePenalty);
		matchCopy.refVerified = true;
		await updateMatch(matchCopy);
	}
} satisfies Actions;
