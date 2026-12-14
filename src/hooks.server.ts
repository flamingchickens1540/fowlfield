import type { Handle } from '@sveltejs/kit/hooks';
import { clearOldSessions, getMatches, getRobots, isValidSession } from './lib/server/db';
import { redirect } from '@sveltejs/kit';
import { currentMatch, updateMatch } from '#lib';
import type { MatchData, Robot } from '#lib/types.ts';

clearOldSessions();
const matches = await getMatches();
let best: MatchData = currentMatch;
matches.forEach((m) => {
	if (m.key > best.key) best = m;
});
updateMatch(best);
console.log('Grabbed match data: ', JSON.stringify(best));

export const handle: Handle = async ({ event, resolve }) => {
	const onAuthPage = event.url.pathname === '/auth' || event.url.pathname.startsWith('/auth/');
	if (onAuthPage) return resolve(event);
	const sessionID = event.cookies.get('sessionID');

	if (sessionID && (await isValidSession(sessionID))) {
		event.locals.isAdmin = !!sessionID;
	} else {
		console.log(`${new Date().toLocaleTimeString()}: Action attempted with invalid session`);
		redirect(303, '/auth');
	}

	const watchingRobotNumber = event.cookies.get('watchingRobot');
	if (watchingRobotNumber) {
		const watchingRobot: Robot | undefined = (await getRobots()).find(
			(r) => r.number == watchingRobotNumber
		);
		if (watchingRobot) event.locals.watchingTeam = watchingRobot;
	}
	return resolve(event);
};
