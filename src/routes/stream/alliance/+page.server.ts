import { getRobots } from '#lib/server/db/index.ts';
import type { Robot } from '#lib/types.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const robots = await getRobots();
	const rpDesc = robots.map((r) => r.RP).sort((a, b) => b - a);
	const avaliable = robots
		.filter((r) => r.allianceNumber == 0)
		.map((r) => ({ ...r, rank: rpDesc.indexOf(r.RP) + 1 }))
		.sort((a, b) => a.rank - b.rank);
	const alliances: Robot[][] = [
		[],
		...[1, 2, 3, 4].map((i) => robots.filter((r) => r.allianceNumber == i))
	];
	return { avaliable, alliances };
};
