import type { MatchData, TimerState } from '#lib/types.ts';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const sessions = sqliteTable('sessions', {
	sessionID: text().primaryKey(),
	issuedTime: integer('issued_time', { mode: 'timestamp' }).notNull()
});

export const robots = sqliteTable('robots', {
	number: text().primaryKey(),
	name: text().notNull(),
	type: integer(),
	card: integer(),
	RP: integer(),
	allianceNumber: integer()
});

export const matches = sqliteTable('matches', {
	key: text('key').primaryKey(),
	phase: text('phase', { enum: ['Auto', 'Teleop', 'PreMatch', 'PreTele', 'PostMatch'] }).notNull(),
	timer: text('timer').notNull(),
	// RP has been awarded for this match; makes finalize safe to repeat
	finalized: integer('finalized', { mode: 'boolean' }).notNull().default(false),
	// RP given to each alliance for this match, so a re-finalize can swap it for the new award
	rpAwarded: text('rp_awarded', { mode: 'json' }).$type<{ red: number; blue: number }>(),
	timerState: text('timer_state', { mode: 'json' }).$type<TimerState | null>(),
	fieldData: text('field_data', { mode: 'json' }).$type<MatchData['fieldData']>().notNull(),
	redScore: text('red_score', { mode: 'json' }).$type<MatchData['redScore']>().notNull(),
	blueScore: text('blue_score', { mode: 'json' }).$type<MatchData['blueScore']>().notNull(),
	redRobots: text('red_robots', { mode: 'json' }).$type<MatchData['redRobots']>().notNull(),
	blueRobots: text('blue_robots', { mode: 'json' }).$type<MatchData['blueRobots']>().notNull(),
	redMiniBots: text('red_mini_bots', { mode: 'json' }).$type<MatchData['redMiniBots']>().notNull(),
	blueMiniBots: text('blue_mini_bots', { mode: 'json' })
		.$type<MatchData['blueMiniBots']>()
		.notNull()
});
