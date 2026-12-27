import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';
import { getGameErrorKind } from './get-game-error-kind';

function apiError(status: number, message: string): AxiosError {
	return new AxiosError('failed', undefined, undefined, undefined, {
		status,
		data: { message, status }
	} as AxiosResponse);
}

describe('getGameErrorKind', () => {
	describe('positive path', () => {
		it('should recognise a 400 about missing words', () => {
			expect(getGameErrorKind(apiError(400, 'Not enough words to generate a game'))).toBe(
				'NOT_ENOUGH_WORDS'
			);
		});

		it('should recognise a language without a level', () => {
			expect(
				getGameErrorKind(apiError(400, 'User does not have any proficiency in the requested language.'))
			).toBe('LANGUAGE_NOT_SET_UP');
		});

		it('should recognise a game that no longer exists', () => {
			expect(getGameErrorKind(apiError(404, 'Ongoing game not found'))).toBe('GAME_NOT_FOUND');
		});
	});

	describe('negative path', () => {
		it('should not blame the vocabulary for other 400s', () => {
			expect(getGameErrorKind(apiError(400, 'AI response is not valid!'))).toBe('UNKNOWN');
		});

		it('should not trust the message of another status', () => {
			expect(getGameErrorKind(apiError(500, 'Not enough words'))).toBe('UNKNOWN');
		});
	});

	describe('edge cases', () => {
		it('should treat errors without a response as unknown', () => {
			expect(getGameErrorKind(new AxiosError('Network Error'))).toBe('UNKNOWN');
			expect(getGameErrorKind(new Error('boom'))).toBe('UNKNOWN');
		});
	});
});
