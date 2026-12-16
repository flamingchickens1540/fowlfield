import { currentMatch, updateMatch } from '#lib';
import { updateRobot } from '#lib/server/db/index.ts';
import { syncMatches, syncRankings } from '#lib/server/tba/index.ts';
import { Cone, type Score } from '#lib/types.ts';
import type { RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async () => {
	// reset for re-count
	for (const score of [currentMatch.redScore, currentMatch.blueScore]) {
		score.cones = 0;
		score.runs = 0;
		score.tickTackToes = 0;
		score.bonusBunnyPoints = 0;
		score.total = 0;
	}

	for (const stack of currentMatch.fieldData) {
		// cone counting
		for (const c of stack.cones) {
			if (c === Cone.Bonus) {
				stack.bonusActive = true;
			} else {
				(c === Cone.Red ? currentMatch.redScore : currentMatch.blueScore).cones++;
			}
		}

		// run counting
		for (let i = 0; i < stack.cones.length && stack.runs < 2; i++) {
			if (stack.cones[i] === Cone.Bonus) continue;
			const color = stack.cones[i],
				j = i;
			while (i < stack.cones.length && stack.cones[i] === color) i++;
			const added = Math.min(Math.floor((i - j) / 3), 2 - stack.runs);
			if (added) {
				const score = color === Cone.Red ? currentMatch.redScore : currentMatch.blueScore;
				score.runs += added * 5;
				stack.runs += added;
			}
		}

		// tic tac toe
		const top = new Map<number, Cone | undefined>();
		for (const field of currentMatch.fieldData) {
			top.set(field.position, field.cones[field.cones.length - 1]);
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
					if (hasBonus(a) || hasBonus(b) || hasBonus(c))
						currentMatch.redScore.bonusBunnyPoints += 20;
				} else if (first === Cone.Blue) {
					currentMatch.blueScore.tickTackToes += 20;
					if (hasBonus(a) || hasBonus(b) || hasBonus(c))
						currentMatch.blueScore.bonusBunnyPoints += 20;
				}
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
	updateMatch(currentMatch);

	// calc rankings
	const slots = ['bot1', 'bot2', 'bot3'] as const;
	if (currentMatch.blueScore.total == currentMatch.redScore.total) {
		const tieRp = currentMatch.redScore.total + currentMatch.redScore.total / 4;
		for (const slot of slots) {
			currentMatch.redRobots[slot].RP += tieRp;
			currentMatch.blueRobots[slot].RP += tieRp;
			updateRobot(currentMatch.redRobots[slot]);
			updateRobot(currentMatch.blueRobots[slot]);
		}
	} else {
		const redWon = currentMatch.redScore.total > currentMatch.blueScore.total;
		const [win, lose] = redWon
			? [currentMatch.redScore.total, currentMatch.blueScore.total]
			: [currentMatch.blueScore.total, currentMatch.redScore.total];
		const winners = redWon ? currentMatch.redRobots : currentMatch.blueRobots;
		const losers = redWon ? currentMatch.blueRobots : currentMatch.redRobots;
		for (const slot of slots) {
			winners[slot].RP += win + lose / 2;
			losers[slot].RP += lose;
			await updateRobot(winners[slot]);
			await updateRobot(losers[slot]);
		}
	}

	// push to tba
	await syncMatches();
	await syncRankings();

	return Response.json({ success: true, currentMatch }, { status: 201 });
};
