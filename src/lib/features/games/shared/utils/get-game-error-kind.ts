import { isAxiosError } from 'axios';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';

export type GameErrorKind = 'NOT_ENOUGH_WORDS' | 'GAME_NOT_FOUND' | 'UNKNOWN';

/**
 * The API has no error codes, and it also answers 400 when the AI response is invalid (where a retry
 * helps), so "not enough words" is told apart by its message.
 */
export function getGameErrorKind(error: unknown): GameErrorKind {
	const status = isAxiosError(error) ? error.response?.status : undefined;

	if (status === 404) {
		return 'GAME_NOT_FOUND';
	}

	if (status === 400 && /not enough words/i.test(getApiErrorMessage(error, ''))) {
		return 'NOT_ENOUGH_WORDS';
	}

	return 'UNKNOWN';
}
