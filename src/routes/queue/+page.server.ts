import { onDeckMatch } from '#lib';
import { getRobots } from '#lib/server/db/index.ts';
import { RobotType } from '#lib/types.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const robots = await getRobots();
	const botNumbers = robots.filter((r) => r.type == RobotType.Bot).flatMap((r) => r.number);
	const miniBotNumbers = robots.filter((r) => r.type == RobotType.MiniBot).flatMap((r) => r.number);
	return { onDeckMatch, botNumbers, miniBotNumbers, robots };
};
