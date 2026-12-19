import { Card, MatchPhase, type MatchData, type Robot, type Score } from '#lib/types.ts';
import { EVENT_KEY, TBA_AUTH_ID, TBA_AUTH_SECRET } from '$app/env/private';
import { getMatches, getRobots } from '../db';

async function post(route: string, body: unknown) {
	const path = `/api/trusted/v1${route}`;
	const json = JSON.stringify(body);
	// TBA signature = md5(secret + path + body)
	const sig = new Bun.CryptoHasher('md5').update(TBA_AUTH_SECRET + path + json).digest('hex');

	// TBA_BASE_URL is a test hook (tests/ point it at a local mock); unset in production
	const base = process.env.TBA_BASE_URL ?? 'https://www.thebluealliance.com';
	const res = await fetch(`${base}${path}`, {
		headers: { 'X-TBA-Auth-Id': TBA_AUTH_ID, 'X-TBA-Auth-Sig': sig },
		method: 'POST',
		body: json,
		signal: AbortSignal.timeout(10_000)
	});

	if (!res.ok) {
		throw new Error(`TBA ${res.status} on ${route}: ${await res.text()}`);
	}
}

function parseKey(key: string) {
	const m = /^(?:(qm|q)(\d+)|(ef|qf|sf|f)(\d+)m(\d+))$/i.exec(key.trim());
	if (!m) return null;
	if (m[1]) return { comp_level: 'qm', set_number: 1, match_number: Number(m[2]) };
	return {
		comp_level: m[3].toLowerCase(),
		set_number: Number(m[4]),
		match_number: Number(m[5])
	};
}

function alliance(robots: MatchData['redRobots'], score: Score) {
	const bots = Object.values(robots) as Robot[];
	const teams = bots.map((r) => `frc${r.number}`);
	return {
		teams,
		score: score.total,
		dqs: bots.filter((r) => r.card === Card.Red).map((r) => `frc${r.number}`)
	};
}

function breakdown(score: Score) {
	return {
		totalAutoPoints: score.auto,
		totalTeleopPoints: score.total - score.auto,
		foulPoints: score.penalty,
		totalPoints: score.total
	};
}

export function toTbaMatches(matches: MatchData[]) {
	return matches
		.filter((m) => m.phase === MatchPhase.PostMatch)
		.flatMap((m) => {
			const id = parseKey(m.key);
			if (!id) return [];
			return [
				{
					...id,
					alliances: {
						red: alliance(m.redRobots, m.redScore),
						blue: alliance(m.blueRobots, m.blueScore)
					},
					score_breakdown: { red: breakdown(m.redScore), blue: breakdown(m.blueScore) }
				}
			];
		});
}

export async function syncMatches() {
	const matches = toTbaMatches(await getMatches());
	if (!matches.length) return;
	await post(`/event/${EVENT_KEY}/matches/update`, matches);
}

export async function syncRankings() {
	const [robots, matches] = await Promise.all([getRobots(), getMatches()]);
	const stats = new Map<string, { played: number; dqs: number }>();
	for (const m of matches) {
		if (m.phase !== MatchPhase.PostMatch || parseKey(m.key)?.comp_level !== 'qm') continue;
		for (const r of [...Object.values(m.redRobots), ...Object.values(m.blueRobots)]) {
			const s = stats.get(r.number) ?? { played: 0, dqs: 0 };
			s.played++;
			if (r.card === Card.Red) s.dqs++;
			stats.set(r.number, s);
		}
	}
	const rankings = robots
		.map((r) => ({ r, ...(stats.get(r.number) ?? { played: 0, dqs: 0 }) }))
		.sort((a, b) => b.r.RP - a.r.RP)
		.map((x, _, all) => ({
			team_key: `frc${x.r.number}`,
			rank: all.findIndex((y) => y.r.RP === x.r.RP) + 1,
			played: x.played,
			dqs: x.dqs,
			RP: x.r.RP
		}));
	if (!rankings.length) return;
	await post(`/event/${EVENT_KEY}/rankings/update`, {
		breakdowns: ['Qualification Points'],
		rankings
	});
}
