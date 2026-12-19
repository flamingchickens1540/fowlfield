import type { Handle } from '@sveltejs/kit/hooks';
import {
	clearOldSessions,
	getMatches,
	getRobots
	// checkSession,
	// sessionCookieOptions
} from './lib/server/db';
// import { redirect } from '@sveltejs/kit';
import { currentMatch, restoreMatch, tickTimer } from '#lib';
import type { Robot } from '#lib/types.ts';

// A stray rejected promise must not take the server down mid-match (Bun exits on them by default).
process.on('unhandledRejection', (e) => console.error('unhandled rejection (still running):', e));
process.on('uncaughtException', (e) => console.error('uncaught exception (still running):', e));

clearOldSessions();
const latest = (await getMatches()).at(-1); // ordered by insertion
if (latest) {
	restoreMatch(latest);
	console.log(
		`Restored match ${latest.key}: ${currentMatch.phase} ${currentMatch.timer}${tickTimer ? ' (clock running)' : ''}`
	);
}

export const handle: Handle = async ({ event, resolve }) => {
	const onAuthPage = event.url.pathname === '/auth' || event.url.pathname.startsWith('/auth/');
	const onStreamPage =
		event.url.pathname === '/stream' || event.url.pathname.startsWith('/stream/');
	if (onAuthPage || onStreamPage) return resolve(event);
	// const sessionID = event.cookies.get('sessionID');

	// const session = sessionID ? await checkSession(sessionID) : { valid: false, renewed: false };
	// if (sessionID && session.valid) {
	// event.locals.isAdmin = true;
	// if (session.renewed) event.cookies.set('sessionID', sessionID, sessionCookieOptions);
	// } else {
	// console.log(`${new Date().toLocaleTimeString()}: Action attempted with invalid session`);
	// if (event.url.pathname.startsWith('/api/'))
	// return Response.json({ success: false, error: 'Not logged in' }, { status: 401 });
	// redirect(303, '/auth');
	// }

	const watchingRobotNumber = event.cookies.get('watchingRobot');
	if (watchingRobotNumber) {
		const watchingRobot: Robot | undefined = (await getRobots()).find(
			(r) => r.number == watchingRobotNumber
		);
		if (watchingRobot) event.locals.watchingTeam = watchingRobot;
	}
	return resolve(event);
};
