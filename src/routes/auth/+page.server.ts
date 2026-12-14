import { fail, redirect, type Actions } from '@sveltejs/kit';
import { ADMIN_PASSWORD } from '$app/env/private';
import { newSession } from '#lib/server/db/index.ts';

export const actions = {
	default: async ({ cookies, request }) => {
		const data = await request.formData();
		const pass = data.get('pass')?.toString();
		if (!pass) return fail(400, { msg: 'Please provide a pass', pass });
		if (pass === ADMIN_PASSWORD) {
			const sessionID = await newSession();
			cookies.set('sessionID', sessionID, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: true,
				maxAge: 60 * 60 * 12
			});
			redirect(303, '/ref');
		} else {
			return fail(401, { msg: 'Incorrect Password', pass });
		}
	}
} satisfies Actions;
