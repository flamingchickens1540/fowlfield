import { addMatch, updateMatch as updateMatchDB } from './server/db';
import {
	Card,
	MatchPhase,
	RobotType,
	type Field,
	type MatchData,
	type OnDeckMatchData
} from './types';

const createRobot = () => ({
	number: '',
	name: '',
	type: RobotType.Bot,
	card: Card.None,
	RP: 0,
	allianceNumber: 0
});

const createAlliance = () => ({
	bot1: createRobot(),
	bot2: createRobot(),
	bot3: createRobot()
});

const blankScorecard = () => ({
	total: 0,
	auto: 0,
	cones: 0,
	runs: 0,
	tickTackToes: 0,
	bonusBunnyPoints: 0,
	penalty: 0
});

const newField = () => {
	const field: Field[] = [];
	for (let i = 0; i < 9; i++) {
		field[i] = {
			position: i + 1,
			cones: [],
			runs: 0,
			bonusActive: false
		};
	}
	return field;
};

export let currentMatch: MatchData = {
	key: '',
	phase: MatchPhase.PreMatch,
	timer: '??:??',
	fieldData: newField(),
	redScore: blankScorecard(),
	blueScore: blankScorecard(),
	refVerified: false,
	finalized: false,
	redRobots: createAlliance(),
	blueRobots: createAlliance(),
	redMiniBots: createAlliance(),
	blueMiniBots: createAlliance()
};

export let onDeckMatch: OnDeckMatchData = {
	redRobots: createAlliance(),
	blueRobots: createAlliance(),
	redMiniBots: createAlliance(),
	blueMiniBots: createAlliance()
};

function getTimerString(ms: number) {
	let seconds = ms / 1000;
	seconds = seconds % 3600;
	const minutes = Math.floor(seconds / 60);
	seconds = Math.floor(seconds % 60);
	let string: string = '0:00';
	if (seconds > 0)
		string = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
	return string;
}

export let timerMs = 0;
export let tickTimer = false;
export async function startPhase(phase: MatchPhase) {
	if (phase == MatchPhase.PreMatch) {
		timerMs = 15000;
		tickTimer = false;
	} else if (phase == MatchPhase.Auto) timerMs = 15000;
	else if (phase == MatchPhase.PreTele) timerMs = 2000;
	else if (phase == MatchPhase.Teleop) timerMs = 120000;
	else if (phase == MatchPhase.PostMatch) tickTimer = false;
	currentMatch.phase = phase;
	void persistTimer();
}
export const toggleTick = async (state: boolean) => {
	tickTimer = state;
	void persistTimer();
};

export async function updateMatchTimer() {
	if (currentMatch.phase == MatchPhase.PreMatch) {
		currentMatch.timer = getTimerString(timerMs);
		if (tickTimer) startPhase(MatchPhase.Auto);
	} else if (currentMatch.phase == MatchPhase.Auto) {
		if (tickTimer) timerMs -= 500;
		currentMatch.timer = getTimerString(timerMs);
		if (timerMs <= 0) startPhase(MatchPhase.PreTele);
	} else if (currentMatch.phase == MatchPhase.PreTele) {
		if (tickTimer) timerMs -= 500;
		currentMatch.timer = getTimerString(0);
		if (timerMs <= 0) startPhase(MatchPhase.Teleop);
	} else if (currentMatch.phase == MatchPhase.Teleop) {
		if (tickTimer) timerMs -= 500;
		currentMatch.timer = getTimerString(timerMs);
		if (timerMs <= 0) startPhase(MatchPhase.PostMatch);
	}
}

setInterval(updateMatchTimer, 500);

export let lastedUpdatedMatch = Date.now();
// The clock is saved with the match, so a restart can pick it up where it left off.
const withTimer = (match: MatchData): MatchData => ({
	...match,
	timerState: { ms: timerMs, tick: tickTimer, at: Date.now() }
});
// Saved on phase changes and timer start/stop (not every tick): ms and `at` stay consistent, so
// elapsed wall time since `at` is exactly how far the clock has run since.
const persistTimer = () =>
	updateMatchDB(withTimer(currentMatch)).catch((e) => console.error('could not save timer', e));

export const updateMatch = async (match: MatchData, time: number = Date.now()) => {
	lastedUpdatedMatch = time;
	currentMatch = match;
	await updateMatchDB(withTimer(match));
};

const NEXT_PHASE: Partial<Record<MatchPhase, MatchPhase>> = {
	[MatchPhase.PreMatch]: MatchPhase.Auto,
	[MatchPhase.Auto]: MatchPhase.PreTele,
	[MatchPhase.PreTele]: MatchPhase.Teleop,
	[MatchPhase.Teleop]: MatchPhase.PostMatch
};
const PHASE_MS: Partial<Record<MatchPhase, number>> = {
	[MatchPhase.Auto]: 15000,
	[MatchPhase.PreTele]: 2000,
	[MatchPhase.Teleop]: 120000
};

/** After a restart: load the saved match and resume its clock, including time spent down. */
export const restoreMatch = (match: MatchData) => {
	currentMatch = match;
	const saved = match.timerState;
	if (!saved) return;
	let phase = match.phase;
	let left = saved.ms;
	let tick = saved.tick;
	if (tick) {
		// a running PreMatch clock goes straight to Auto, so treat it as 0ms left
		if (phase === MatchPhase.PreMatch) left = 0;
		left -= Date.now() - saved.at;
		for (let next = NEXT_PHASE[phase]; left <= 0 && next; next = NEXT_PHASE[phase]) {
			phase = next;
			left += PHASE_MS[phase] ?? 0;
		}
		if (phase === MatchPhase.PostMatch) tick = false;
	}
	currentMatch.phase = phase;
	timerMs = Math.max(left, 0);
	tickTimer = tick;
	currentMatch.timer = getTimerString(timerMs);
};
export const newMatch = async (match: MatchData, time: number = Date.now()) => {
	match.fieldData = newField();
	match.redScore = blankScorecard();
	match.blueScore = blankScorecard();
	match.finalized = false;
	match.rpAwarded = null;
	match.phase = MatchPhase.PreMatch;
	match.timerState = null;
	// insert first: a duplicate key throws here and leaves the live match untouched
	await addMatch(match);
	lastedUpdatedMatch = time;
	currentMatch = match;
};

export const updateOnDeckMatch = async (match: OnDeckMatchData) => {
	onDeckMatch = match;
};

export const clearOnDeckMatch = () => {
	onDeckMatch = {
		redRobots: createAlliance(),
		blueRobots: createAlliance(),
		redMiniBots: createAlliance(),
		blueMiniBots: createAlliance()
	};
};
