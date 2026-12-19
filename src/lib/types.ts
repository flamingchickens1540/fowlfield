export enum RobotType {
	Bot,
	MiniBot
}

export enum Card {
	None,
	Yellow,
	Red
}

export type Robot = {
	number: string;
	name: string;
	type: RobotType;
	card: Card;
	RP: number;
	allianceNumber: number;
};

export enum Cone {
	Red,
	Blue,
	Bonus
}

export type Score = {
	total: number;
	auto: number;
	cones: number;
	runs: number;
	tickTackToes: number;
	bonusBunnyPoints: number;
	penalty: number;
};

export type Field = {
	position: number;
	cones: Cone[];
	runs: number;
	bonusActive: boolean;
};

export enum MatchPhase {
	Auto = 'Auto',
	Teleop = 'Teleop',
	PreMatch = 'PreMatch',
	PostMatch = 'PostMatch',
	PreTele = 'PreTele'
}

// Saved with the match so a restart can resume the clock: ms left, was it running, when it was saved.
export type TimerState = { ms: number; tick: boolean; at: number };

export type MatchData = {
	key: string;
	fieldData: Field[];
	phase: MatchPhase;
	timer: string;
	redScore: Score;
	blueScore: Score;
	refVerified: boolean;
	finalized: boolean;
	rpAwarded?: { red: number; blue: number } | null;
	timerState?: TimerState | null;
	redRobots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	blueRobots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	redMiniBots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	blueMiniBots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
};

export type OnDeckMatchData = {
	redRobots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	blueRobots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	redMiniBots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
	blueMiniBots: {
		bot1: Robot;
		bot2: Robot;
		bot3: Robot;
	};
};
