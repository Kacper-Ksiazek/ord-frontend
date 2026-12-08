import { afterEach, describe, expect, it, vi } from 'vitest';

const publicEnv = vi.hoisted(() => ({
	PUBLIC_E2E: undefined as string | undefined,
	PUBLIC_DEV_LOGIN_EMAIL: 'dev@example.com',
	PUBLIC_DEV_LOGIN_OTP: '654321'
}));

vi.mock('$app/env', () => ({
	dev: true
}));

vi.mock('$app/env/public', () => ({
	get PUBLIC_E2E() {
		return publicEnv.PUBLIC_E2E;
	},
	get PUBLIC_DEV_LOGIN_EMAIL() {
		return publicEnv.PUBLIC_DEV_LOGIN_EMAIL;
	},
	get PUBLIC_DEV_LOGIN_OTP() {
		return publicEnv.PUBLIC_DEV_LOGIN_OTP;
	}
}));

describe('dev-login-email', () => {
	afterEach(() => {
		vi.resetModules();
		publicEnv.PUBLIC_E2E = undefined;
	});

	it('returns empty credentials when PUBLIC_E2E is set', async () => {
		publicEnv.PUBLIC_E2E = 'true';

		const { getDevLoginEmail, getDevLoginOtp } = await import('./dev-login-email');

		expect(getDevLoginEmail()).toBe('');
		expect(getDevLoginOtp()).toBe('');
	});

	it('returns dev credentials in local development', async () => {
		publicEnv.PUBLIC_E2E = undefined;

		const { getDevLoginEmail, getDevLoginOtp } = await import('./dev-login-email');

		expect(getDevLoginEmail()).toBe('dev@example.com');
		expect(getDevLoginOtp()).toBe('654321');
	});
});
