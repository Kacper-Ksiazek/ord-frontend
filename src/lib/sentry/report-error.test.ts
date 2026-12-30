import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SSEStreamError } from '$lib/api-client/utils/sse-stream-error';

const { captureException, isSentryEnabled } = vi.hoisted(() => ({
	captureException: vi.fn(),
	isSentryEnabled: vi.fn(() => true)
}));

vi.mock('@sentry/sveltekit', () => ({ captureException }));
vi.mock('./config', () => ({
	isSentryEnabled,
	shouldReportApiError: (status?: number) => isSentryEnabled() && status === 500
}));

import { reportApiError, reportUnexpectedError, toEndpointName } from './report-error';

beforeEach(() => {
	captureException.mockClear();
	isSentryEnabled.mockReturnValue(true);
});

describe('toEndpointName', () => {
	it('drops the host, the query and ids', () => {
		expect(
			toEndpointName(
				'get',
				'https://api.test/api/v1/words/0b9c1d2e-1111-2222-3333-444455556666/details/7?q=secret'
			)
		).toBe('GET /api/v1/words/:id/details/:id');
	});

	it('works without a request', () => {
		expect(toEndpointName()).toBe('GET ');
	});
});

describe('reportApiError', () => {
	it('groups by endpoint', () => {
		const error = new Error('Request failed');

		reportApiError(error, { source: 'axios', status: 500, method: 'post', url: '/api/v1/words' });

		expect(captureException).toHaveBeenCalledWith(error, {
			tags: { source: 'axios', http_status: '500', endpoint: 'POST /api/v1/words' },
			fingerprint: ['api-error', 'POST /api/v1/words', '500']
		});
	});

	it('skips expected failures', () => {
		for (const status of [undefined, 400, 401, 502]) {
			reportApiError(new Error('x'), { source: 'axios', status });
		}

		expect(captureException).not.toHaveBeenCalled();
	});
});

describe('reportUnexpectedError', () => {
	it('reports errors of our own code', () => {
		const error = new TypeError('x is undefined');

		reportUnexpectedError(error);

		expect(captureException).toHaveBeenCalledWith(error);
	});

	it('does not repeat failed requests', () => {
		reportUnexpectedError(new AxiosError('Request failed'));
		reportUnexpectedError(new SSEStreamError(500));

		expect(captureException).not.toHaveBeenCalled();
	});

	it('sends nothing when Sentry is off', () => {
		isSentryEnabled.mockReturnValue(false);
		reportUnexpectedError(new Error('x'));

		expect(captureException).not.toHaveBeenCalled();
	});
});
