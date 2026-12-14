import { currentMatch } from '#lib';
import type { Score } from '#lib/types.ts';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
	const data = await request.json();
	const color = data.color;
	if (color == 'blue') currentMatch.redScore.penalty++;
	else if (color == 'red') currentMatch.blueScore.penalty++;
	else throw new Error('Impossible foul color');
	currentMatch.redScore.total = 0;
	currentMatch.blueScore.total = 0;
	for (const key of Object.keys(currentMatch.redScore) as (keyof Score)[]) {
		currentMatch.redScore.total += currentMatch.redScore[key];
		currentMatch.blueScore.total += currentMatch.blueScore[key];
	}
	return Response.json({ success: true, currentMatch }, { status: 201 });
};
