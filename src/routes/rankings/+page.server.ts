import { getRobots } from '#lib/server/db/index.ts';
import { RobotType } from '#lib/types.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	let robots = await getRobots();
	robots = robots.filter((r) => r.type == RobotType.Bot);
	robots.sort((a, b) => b.RP - a.RP);
	console.log(robots);
	return { robots };
};
