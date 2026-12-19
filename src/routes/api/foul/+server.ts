import { currentMatch, updateMatch } from '#lib';
import type { Score } from '#lib/types.ts';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
	const data = await request.json();
	const color = data.color;
	if (color == 'blue') currentMatch.redScore.penalty += 10;
	else if (color == 'red') currentMatch.blueScore.penalty += 10;
	else throw new Error('Impossible foul color');
	currentMatch.redScore.total = 0;
	currentMatch.blueScore.total = 0;
	for (const key of Object.keys(currentMatch.redScore) as (keyof Score)[]) {
		currentMatch.redScore.total += currentMatch.redScore[key];
		currentMatch.blueScore.total += currentMatch.blueScore[key];
	}
	// save every tap, so a crash or restart loses nothing
	await updateMatch(currentMatch);
	return Response.json({ success: true, currentMatch }, { status: 201 });
};
