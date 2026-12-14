import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { DATABASE_URL } from '$app/env/private';
import { eq, lt } from 'drizzle-orm';
import type { MatchData, Robot } from '#lib/types.ts';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const client = createClient({ url: DATABASE_URL });
await client.execute('PRAGMA foreign_keys = ON');

export const db = drizzle(client, { schema });

export async function newSession() {
	const sessionID = crypto.randomUUID();
	await db.insert(schema.sessions).values({
		sessionID,
		issuedTime: new Date()
	});
	return sessionID;
}

export async function isValidSession(sessionId: string): Promise<boolean> {
	const [session] = await db
		.select()
		.from(schema.sessions)
		.where(eq(schema.sessions.sessionID, sessionId));

	if (!session) return false;

	const age = Date.now() - session.issuedTime.getTime();
	return age <= 3 * 60 * 60 * 1000;
}

export async function clearOldSessions() {
	await db
		.delete(schema.sessions)
		.where(lt(schema.sessions.issuedTime, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}

export async function newRobot(data: Robot) {
	await db.insert(schema.robots).values(data);
}

export async function getRobots(): Promise<Robot[]> {
	return (await db.select().from(schema.robots)) as Robot[];
}

export async function removeRobot(number: string) {
	await db.delete(schema.robots).where(eq(schema.robots.number, number));
}

export async function updateRobot(data: Robot) {
	await db.update(schema.robots).set(data).where(eq(schema.robots.number, data.number));
}
export async function updateRobots(data: Robot[]) {
	await db.transaction(async (tx) => {
		for (const robot of data) {
			await tx.update(schema.robots).set(robot).where(eq(schema.robots.number, robot.number));
		}
	});
}

export async function addMatch(data: MatchData) {
	await db.insert(schema.matches).values(data);
}

export async function updateMatch(data: MatchData) {
	await db.update(schema.matches).set(data).where(eq(schema.matches.key, data.key));
}

export async function getMatches() {
	return (await db.select().from(schema.matches)) as MatchData[];
}
