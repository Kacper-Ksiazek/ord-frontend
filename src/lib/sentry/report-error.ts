import * as Sentry from '@sentry/sveltekit';
import { isAxiosError } from 'axios';
import { SSEStreamError } from '$lib/api-client/utils/sse-stream-error';
import { isSentryEnabled, shouldReportApiError } from './config';

interface FailedRequest {
	source: 'axios' | 'sse';
	status?: number;
	method?: string;
	url?: string;
}

/** One name per endpoint: no query string (it can hold what the learner typed) and no ids. */
export function toEndpointName(method = 'GET', url = ''): string {
	const path = url
		.replace(/^https?:\/\/[^/]+/, '')
		.replace(/[?#].*$/, '')
		.replace(/\/([0-9a-f]{8}-[0-9a-f-]{27}|\d+)(?=\/|$)/gi, '/:id');

	return `${method.toUpperCase()} ${path}`;
}

/** Reports a failed request. Every endpoint is a separate issue; by default they all share one. */
export function reportApiError(error: unknown, { source, status, method, url }: FailedRequest) {
	if (!shouldReportApiError(status)) {
		return;
	}

	const endpoint = toEndpointName(method, url);

	Sentry.captureException(error, {
		tags: { source, http_status: String(status), endpoint },
		fingerprint: ['api-error', endpoint, String(status)]
	});
}

/** For errors of queries and mutations. Failed requests are reported where they are sent. */
export function reportUnexpectedError(error: unknown) {
	if (!isSentryEnabled() || isAxiosError(error) || error instanceof SSEStreamError) {
		return;
	}

	Sentry.captureException(error);
}
