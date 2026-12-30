import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { isExplanationNotFoundError } from './explain-detail-error';

function apiError(status?: number): AxiosError {
	return new AxiosError(
		'Request failed',
		status === undefined ? 'ERR_NETWORK' : undefined,
		undefined,
		undefined,
		status === undefined
			? undefined
			: ({
					status,
					data: { message: 'technical' }
				} as AxiosResponse)
	);
}

describe('isExplanationNotFoundError', () => {
	it('treats HTTP 404 as not found', () => {
		expect(isExplanationNotFoundError(apiError(404))).toBe(true);
	});

	it('does not treat network or server failures as not found', () => {
		expect(isExplanationNotFoundError(apiError(500))).toBe(false);
		expect(isExplanationNotFoundError(apiError())).toBe(false);
		expect(isExplanationNotFoundError(new Error('boom'))).toBe(false);
	});
});
