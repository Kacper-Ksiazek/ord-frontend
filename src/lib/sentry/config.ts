import {
	PUBLIC_E2E,
	PUBLIC_SENTRY_DEBUG,
	PUBLIC_SENTRY_DSN,
	PUBLIC_SENTRY_ENVIRONMENT
} from '$app/env/public';
import type { BrowserOptions, ErrorEvent, NodeOptions } from '@sentry/sveltekit';

const LOCAL_HOSTNAME = /^(localhost|.+\.localhost|127(\.\d+){3}|0\.0\.0\.0|\[?::1\]?)$/i;

export function isLocalHostname(hostname: string): boolean {
	return LOCAL_HOSTNAME.test(hostname);
}

export function isSentryEnabled(): boolean {
	if (PUBLIC_E2E === 'true') {
		return false;
	}

	if (!PUBLIC_SENTRY_DSN?.trim()) {
		return false;
	}

	// Vite dev server (localhost) and explicit development environment — no Sentry noise.
	if (import.meta.env.DEV || getSentryEnvironment() === 'development') {
		return false;
	}

	// A production build opened on localhost (`vite preview`).
	return !(typeof location !== 'undefined' && isLocalHostname(location.hostname));
}

export function getSentryEnvironment(): string {
	return PUBLIC_SENTRY_ENVIRONMENT ?? (import.meta.env.DEV ? 'development' : 'production');
}

/** The server has no `location`, so a local preview is recognised by the address of the request. */
export function dropLocalEvent(event: ErrorEvent): ErrorEvent | null {
	const url = event.request?.url;

	return url && URL.canParse(url) && isLocalHostname(new URL(url).hostname) ? null : event;
}

/** Shared Sentry options — errors only, no session replay or performance tracing. */
export function getSentryOptions(): BrowserOptions & NodeOptions {
	return {
		dsn: PUBLIC_SENTRY_DSN,
		enabled: isSentryEnabled(),
		environment: getSentryEnvironment(),
		debug: PUBLIC_SENTRY_DEBUG === 'true',
		tracesSampleRate: 0,
		beforeSend: dropLocalEvent
	};
}

export function shouldReportApiError(status?: number): boolean {
	if (!isSentryEnabled()) {
		return false;
	}

	// Unexpected 500s only. Network errors are the learner's connection, and the API reports a failing
	// AI service (502) itself, with the real cause.
	return status === 500;
}
