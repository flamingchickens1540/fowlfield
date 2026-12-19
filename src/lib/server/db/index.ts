import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { DATABASE_URL } from '$app/env/private';
import { eq, lt, sql } from 'drizzle-orm';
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

// One lifetime for the cookie and the DB row, so a browser never holds a cookie the server already rejects.
export const SESSION_MS = 12 * 60 * 60 * 1000;
export const sessionCookieOptions = {
	path: '/',
	httpOnly: true,
	sameSite: 'lax',
	secure: true,
	maxAge: SESSION_MS / 1000
} as const;
const RENEW_AFTER_MS = 60 * 60 * 1000;

/** `renewed` means the expiry was pushed out, so the caller should re-send the cookie. */
export async function checkSession(
	sessionId: string
): Promise<{ valid: boolean; renewed: boolean }> {
	const [session] = await db
		.select()
		.from(schema.sessions)
		.where(eq(schema.sessions.sessionID, sessionId));

	if (!session) return { valid: false, renewed: false };

	const age = Date.now() - session.issuedTime.getTime();
	if (age > SESSION_MS) return { valid: false, renewed: false };
	// sliding expiry: a screen that stays open (display, ref tablet) never gets logged out
	if (age > RENEW_AFTER_MS) {
		await db
			.update(schema.sessions)
			.set({ issuedTime: new Date() })
			.where(eq(schema.sessions.sessionID, sessionId));
		return { valid: true, renewed: true };
	}
	return { valid: true, renewed: false };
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
	// insertion order: the last row is the most recently added match
	return (await db
		.select()
		.from(schema.matches)
		.orderBy(sql`rowid`)) as MatchData[];
}
