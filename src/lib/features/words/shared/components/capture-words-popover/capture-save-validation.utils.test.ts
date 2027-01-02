import { describe, expect, it } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { parseCaptureWordsBatchApiErrors } from './capture-save-validation.utils';

describe('parseCaptureWordsBatchApiErrors', () => {
	it('maps indexed API field errors to capture rows', () => {
		const error = new AxiosError(
			'Validation failed',
			'ERR_BAD_REQUEST',
			undefined,
			undefined,
			{
				status: 400,
				statusText: 'Bad Request',
				headers: {},
				config: { headers: new AxiosHeaders() },
				data: {
					status: 400,
					message: 'Validation failed',
					errors: [
						{
							field: 'words[0].translation',
							errorMessage: 'Translation word must be between 1 and 255 characters'
						}
					]
				}
			}
		);

		expect(parseCaptureWordsBatchApiErrors(error)).toEqual({
			0: {
				translation: 'Translation word must be between 1 and 255 characters'
			}
		});
	});

	it('returns an empty object for unrelated errors', () => {
		expect(parseCaptureWordsBatchApiErrors(new Error('boom'))).toEqual({});
	});
});