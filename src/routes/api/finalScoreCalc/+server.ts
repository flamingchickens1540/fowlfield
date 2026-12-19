import { currentMatch, updateMatch } from '#lib';
import { getRobots, updateRobots } from '#lib/server/db/index.ts';
import { syncMatches, syncRankings } from '#lib/server/tba/index.ts';
import { Cone, type Robot, type Score } from '#lib/types.ts';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async () => {
	// totals the previous finalize awarded RP for; used to replace (not add to) that award
	const prevRed = currentMatch.redScore.total;
	const prevBlue = currentMatch.blueScore.total;
	// reset for re-count
	for (const score of [currentMatch.redScore, currentMatch.blueScore]) {
		score.cones = 0;
		score.runs = 0;
		score.tickTackToes = 0;
		score.bonusBunnyPoints = 0;
		score.total = 0;
	}

	// Recount from the cones. Auto points are NOT recounted (not knowable post-match; the ref sets
	// them in verify), so bunny bonuses on auto cones are not rebuilt either.
	for (const stack of currentMatch.fieldData) {
		stack.runs = 0; // recount from zero, otherwise runs from live scoring cap the recount
		const bunnyAt = stack.cones.indexOf(Cone.Bonus);
		stack.bonusActive = bunnyAt !== -1;
		let streak = 0;
		let prev: Cone | undefined;
		stack.cones.forEach((c, i) => {
			if (c === Cone.Bonus) {
				// a bonus cone breaks a streak and is worth nothing itself
				streak = 0;
				prev = undefined;
				return;
			}
			const score = c === Cone.Red ? currentMatch.redScore : currentMatch.blueScore;
			score.cones++;
			if (stack.bonusActive) score.bonusBunnyPoints++;
			streak = c === prev ? streak + 1 : 1;
			prev = c;
			// every 3 in a row is a run (6 = 2 runs), max 2 per stack
			if (streak % 3 === 0 && stack.runs < 2) {
				score.runs += 5;
				stack.runs++;
				// a run only doubles if it completes after the bunny was placed
				if (stack.bonusActive && i > bunnyAt) score.bonusBunnyPoints += 5;
			}
		});
	}

	// tic tac toe
	const top = new Map<number, Cone | undefined>();
	for (const field of currentMatch.fieldData) {
		let topColor = field.cones[field.cones.length - 1];
		if (topColor === Cone.Bonus) topColor = field.cones[field.cones.length - 2];
		top.set(field.position, topColor);
	}
	const lines = [
		// rows
		[2, 3, 4],
		[1, 9, 5],
		[8, 7, 6],
		// columns
		[2, 1, 8],
		[3, 9, 7],
		[4, 5, 6],
		// diagonals
		[2, 9, 6],
		[4, 9, 8]
	];

	const hasBonus = (pos: number) =>
		currentMatch.fieldData.find((s) => s.position == pos)?.cones.includes(Cone.Bonus);

	for (const [a, b, c] of lines) {
		const first = top.get(a);
		if (first === undefined) continue;

		if (first === top.get(b) && first === top.get(c)) {
			if (first === Cone.Red) {
				currentMatch.redScore.tickTackToes += 20;
				if (hasBonus(a) || hasBonus(b) || hasBonus(c)) currentMatch.redScore.bonusBunnyPoints += 20;
			} else if (first === Cone.Blue) {
				currentMatch.blueScore.tickTackToes += 20;
				if (hasBonus(a) || hasBonus(b) || hasBonus(c))
					currentMatch.blueScore.bonusBunnyPoints += 20;
			}
		}
	}

	// calc total score
	currentMatch.redScore.total = 0;
	currentMatch.blueScore.total = 0;
	for (const key of Object.keys(currentMatch.redScore) as (keyof Score)[]) {
		currentMatch.redScore.total += currentMatch.redScore[key];
		currentMatch.blueScore.total += currentMatch.blueScore[key];
	}

	// RP is awarded once per match; finalizing again replaces the earlier award with the new one.
	// shortcut: the earlier award is rebuilt from the totals saved at the last finalize, so score edits between finalizes skew the delta; upgrade: store the RP awarded per match
	// Read fresh robot rows: the copies inside the match were taken when it was queued and can be stale.
	// Only qualification matches (qm1, q1) award RP; playoff and practice matches must not change rankings.
	const awardsRp = /^qm?\d+$/i.test(currentMatch.key.trim());
	if (awardsRp) {
		const { redScore, blueScore } = currentMatch;
		const rp = (mine: number, theirs: number) =>
			mine === theirs ? mine + mine / 4 : mine > theirs ? mine + theirs / 2 : mine;
		const was = currentMatch.finalized;
		const robots = await getRobots();
		const updates: Robot[] = [];
		const slots = ['bot1', 'bot2', 'bot3'] as const;
		for (const [alliance, award, old] of [
			[currentMatch.redRobots, rp(redScore.total, blueScore.total), rp(prevRed, prevBlue)],
			[currentMatch.blueRobots, rp(blueScore.total, redScore.total), rp(prevBlue, prevRed)]
		] as const) {
			for (const slot of slots) {
				const row = robots.find((r) => r.number === alliance[slot].number);
				if (!row) continue;
				row.RP += award - (was ? old : 0);
				alliance[slot].RP = row.RP;
				updates.push(row);
			}
		}
		await updateRobots(updates);
		currentMatch.finalized = true;
	}
	await updateMatch(currentMatch);

	// push to TBA in the background: a TBA outage or hang must not block or fail the match.
	// Every finalize re-sends all matches and the rankings, so a missed push heals on the next one.
	void Promise.allSettled([syncMatches(), syncRankings()]).then((results) =>
		results.forEach((r) => r.status === 'rejected' && console.error('TBA sync failed:', r.reason))
	);

	return Response.json({ success: true, currentMatch }, { status: 201 });
};
