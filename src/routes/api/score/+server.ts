import { currentMatch, updateMatch } from '#lib';
import { Cone, MatchPhase, type Score } from '#lib/types.ts';
import { type RequestHandler } from '@sveltejs/kit';

const LINES = [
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

/** Tic tac toe points per team, and how many of those are bonus-bunny points (+20 per line touching a bunny stack). */
function scanLines() {
	const top = new Map<number, Cone | undefined>();
	for (const field of currentMatch.fieldData) {
		let topColor = field.cones[field.cones.length - 1];
		if (topColor === Cone.Bonus) topColor = field.cones[field.cones.length - 2];
		top.set(field.position, topColor);
	}
	const hasBonus = (pos: number) =>
		currentMatch.fieldData.find((s) => s.position == pos)?.cones.includes(Cone.Bonus);
	const out = { red: { ttt: 0, bunny: 0 }, blue: { ttt: 0, bunny: 0 } };
	for (const [a, b, c] of LINES) {
		const first = top.get(a);
		if (first === undefined || first !== top.get(b) || first !== top.get(c)) continue;
		const side = first === Cone.Red ? out.red : first === Cone.Blue ? out.blue : null;
		if (!side) continue;
		side.ttt += 20;
		if (hasBonus(a) || hasBonus(b) || hasBonus(c)) side.bunny += 20;
	}
	return out;
}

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

	const before = scanLines(); // line state before this cone is placed

	//handle bonus bunny
	if (cone === Cone.Bonus) {
		if (!stack.bonusActive)
			stack.cones.forEach((c) =>
				c === Cone.Red
					? currentMatch.redScore.bonusBunnyPoints++
					: currentMatch.blueScore.bonusBunnyPoints++
			);
		stack.bonusActive = true;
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

			// every 3 in a row is a run, so 6 in a row = 2 runs (max 2 per stack)
			if (streak % 3 === 0) {
				score.runs += 5;
				if (stack.bonusActive) score.bonusBunnyPoints += 5;
				stack.runs++;
			}
		}
	}

	// tic tac toes can change for both teams on any cone: recompute them, and only add the CHANGE in
	// bunny line points (adding the full amount every tap made them pile up)
	const after = scanLines();
	for (const side of ['red', 'blue'] as const) {
		const sc = side === 'red' ? currentMatch.redScore : currentMatch.blueScore;
		sc.tickTackToes = after[side].ttt;
		sc.bonusBunnyPoints += after[side].bunny - before[side].bunny;
	}

	// calc total score
	currentMatch.redScore.total = 0;
	currentMatch.blueScore.total = 0;
	for (const key of Object.keys(score) as (keyof Score)[]) {
		currentMatch.redScore.total += currentMatch.redScore[key];
		currentMatch.blueScore.total += currentMatch.blueScore[key];
	}
	// save every tap, so a crash or restart loses nothing
	await updateMatch(currentMatch);
	return Response.json({ success: true, currentMatch }, { status: 201 });
};
