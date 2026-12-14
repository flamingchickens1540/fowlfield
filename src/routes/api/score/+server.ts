import { currentMatch } from '#lib';
import { Cone, MatchPhase, type Score } from '#lib/types.ts';
import { type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
	const data = await request.json();
	const color = data.coneColor;
	const scoreColor = data.robotColor;
	if (scoreColor != 'blue' && scoreColor != 'red') throw Error('Impossible robot color');
	const pos = data.pos;
	const stack = currentMatch.fieldData.find((s) => s.position == pos);
	if (!stack) throw Error('Impossible stack attempt');
	const cone =
		color == 'red' ? Cone.Red : color == 'blue' ? Cone.Blue : color == 'bonus' ? Cone.Bonus : null;
	if (cone === null) throw Error('Impossible Cone Type');
	const score = scoreColor == 'red' ? currentMatch.redScore : currentMatch.blueScore;

	//handle bonus bunny
	if (cone === Cone.Bonus) {
		stack.bonusActive = true;
		if (!stack.bonusActive)
			stack.cones.forEach((c) =>
				c === Cone.Red
					? currentMatch.redScore.bonusBunnyPoints++
					: currentMatch.blueScore.bonusBunnyPoints++
			);
	}
	stack.cones.push(cone);

	// bonus bunny doesn't count for points
	if (cone !== Cone.Bonus) {
		// basic cone and auto cone counting
		score.cones++;
		if (stack.bonusActive) score.bonusBunnyPoints++;
		if (currentMatch.phase === MatchPhase.Auto) {
			score.auto += 5;
			if (stack.bonusActive) score.bonusBunnyPoints += 5;
		}

		// run counting
		if (stack.runs < 2) {
			let streak = 0;
			for (let i = stack.cones.length - 1; i >= 0; i--) {
				if (stack.cones[i] !== cone) break;
				streak++;
			}

			if (streak === 3) {
				score.runs += 5;
				if (stack.bonusActive) score.bonusBunnyPoints += 5;
				stack.runs++;
			}
		}
	}

	// count tic tac toes (for both teams, as it can change)
	currentMatch.blueScore.tickTackToes = 0;
	currentMatch.redScore.tickTackToes = 0;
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
	for (const key of Object.keys(score) as (keyof Score)[]) {
		currentMatch.redScore.total += currentMatch.redScore[key];
		currentMatch.blueScore.total += currentMatch.blueScore[key];
	}
	return Response.json({ success: true, currentMatch }, { status: 201 });
};
