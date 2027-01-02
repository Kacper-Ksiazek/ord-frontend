import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { getApiErrorMessage, readApiErrorText } from './get-api-error-message';

function apiError(status: number, message: unknown): AxiosError {
	return new AxiosError('Request failed', undefined, undefined, undefined, {
		status,
		data: { message, status }
	} as AxiosResponse);
}

const TECHNICAL =
	'Unexpected error occurred - Exception: org.springframework.mail.MailAuthenticationException';

describe('getApiErrorMessage', () => {
	it('never shows the text sent by the API', () => {
		for (const status of [400, 401, 404, 409, 500, 502]) {
			expect(getApiErrorMessage(apiError(status, TECHNICAL), 'Could not save.')).toBe(
				'Could not save.'
			);
		}
	});

	it('translates the errors the learner can fix', () => {
		expect(getApiErrorMessage(apiError(401, 'OTP code has expired'), 'x')).toMatch(/expired/i);
		expect(getApiErrorMessage(apiError(409, 'Word already exists for this user'), 'x')).toMatch(
			/already in your vocabulary/i
		);
	});

	it('does not trust a known text with another status', () => {
		expect(getApiErrorMessage(apiError(500, 'OTP code has expired'), 'fallback')).toBe('fallback');
	});

	it('tells about a missing connection', () => {
		const offline = new AxiosError('Network Error', 'ERR_NETWORK');

		expect(getApiErrorMessage(offline, 'fallback')).toMatch(/connection/i);
	});

	it('shows a plain Error message when it is learner-facing copy', () => {
		expect(getApiErrorMessage(new Error('Learning language switch timed out.'), 'fallback')).toBe(
			'Learning language switch timed out.'
		);
	});

	it('uses the fallback for anything else', () => {
		expect(getApiErrorMessage(new Error(''), 'fallback')).toBe('fallback');
		expect(getApiErrorMessage(null, 'fallback')).toBe('fallback');
	});
});

describe('readApiErrorText', () => {
	it('reads the message or gives an empty text', () => {
		expect(readApiErrorText(apiError(400, 'Not enough words'))).toBe('Not enough words');
		expect(readApiErrorText(apiError(400, 5))).toBe('');
		expect(readApiErrorText(new Error('boom'))).toBe('');
	});
});
