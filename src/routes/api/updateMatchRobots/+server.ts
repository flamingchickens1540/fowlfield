import { onDeckMatch, updateOnDeckMatch } from '#lib';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
	const data = await request.json();
	const match = data.match;
	updateOnDeckMatch(match);
	return Response.json({ success: true, onDeckMatch }, { status: 201 });
};
