import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/public', () => ({
	PUBLIC_E2E: undefined,
	PUBLIC_SENTRY_DSN: 'https://example.ingest.sentry.io/123',
	PUBLIC_SENTRY_ENVIRONMENT: 'development',
	PUBLIC_SENTRY_DEBUG: undefined
}));

import type { ErrorEvent } from '@sentry/sveltekit';
import { dropLocalEvent, isLocalHostname, isSentryEnabled } from './config';

describe('sentry config', () => {
	afterEach(() => {
		vi.resetModules();
	});

	it('is disabled when environment is development', () => {
		expect(isSentryEnabled()).toBe(false);
	});

	it('is enabled for production environment when DSN is set', async () => {
		vi.doMock('$app/env/public', () => ({
			PUBLIC_E2E: undefined,
			PUBLIC_SENTRY_DSN: 'https://example.ingest.sentry.io/123',
			PUBLIC_SENTRY_ENVIRONMENT: 'production',
			PUBLIC_SENTRY_DEBUG: undefined
		}));
		const { isSentryEnabled: isEnabled } = await import('./config');
		expect(isEnabled()).toBe(import.meta.env.DEV ? false : true);
	});

	it('reports API 500 only when Sentry is enabled', async () => {
		vi.doMock('$app/env/public', () => ({
			PUBLIC_E2E: undefined,
			PUBLIC_SENTRY_DSN: 'https://example.ingest.sentry.io/123',
			PUBLIC_SENTRY_ENVIRONMENT: 'production',
			PUBLIC_SENTRY_DEBUG: undefined
		}));
		const { shouldReportApiError: reportApiError } = await import('./config');
		if (import.meta.env.DEV) {
			expect(reportApiError(500)).toBe(false);

			return;
		}
		expect(reportApiError(500)).toBe(true);
		expect(reportApiError(502)).toBe(false);
		expect(reportApiError(undefined)).toBe(false);
		expect(reportApiError(401)).toBe(false);
		expect(reportApiError(400)).toBe(false);
	});
});

describe('localhost', () => {
	it('recognises local addresses only', () => {
		for (const local of ['localhost', 'app.localhost', '127.0.0.1', '0.0.0.0', '[::1]']) {
			expect(isLocalHostname(local)).toBe(true);
		}
		for (const remote of ['ord.app', 'localhost.example.com', 'my-localhost']) {
			expect(isLocalHostname(remote)).toBe(false);
		}
	});

	it('drops server events of a local preview', () => {
		const event = (url?: string) => ({ request: { url } }) as ErrorEvent;

		expect(dropLocalEvent(event('http://localhost:4173/login'))).toBeNull();
		expect(dropLocalEvent(event('https://ord.app/login'))).not.toBeNull();
		expect(dropLocalEvent(event())).not.toBeNull();
	});
});
