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
}
export const toggleTick = async (state: boolean) => (tickTimer = state);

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
export const updateMatch = async (match: MatchData, time: number = Date.now()) => {
	lastedUpdatedMatch = time;
	currentMatch = match;
	await updateMatchDB(match);
};
export const newMatch = async (match: MatchData, time: number = Date.now()) => {
	match.fieldData = newField();
	match.redScore = blankScorecard();
	match.blueScore = blankScorecard();
	lastedUpdatedMatch = time;
	currentMatch = match;
	await addMatch(match);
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
