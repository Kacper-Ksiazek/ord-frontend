import { isAxiosError } from 'axios';
import { readApiErrorText } from '$lib/utils/get-api-error-message';

export type GameErrorKind =
	| 'NOT_ENOUGH_WORDS'
	/** The learner has not set a level for the chosen language. */
	| 'LANGUAGE_NOT_SET_UP'
	| 'GAME_NOT_FOUND'
	| 'UNKNOWN';

/**
 * The API has no error codes, and it also answers 400 when the AI response is invalid (where a retry
 * helps), so the errors the learner can fix are told apart by their messages.
 */
export function getGameErrorKind(error: unknown): GameErrorKind {
	const status = isAxiosError(error) ? error.response?.status : undefined;

	if (status === 404) {
		return 'GAME_NOT_FOUND';
	}

	if (status === 400) {
		const message = readApiErrorText(error);

		if (/not enough words/i.test(message)) return 'NOT_ENOUGH_WORDS';
		if (/does not have any proficiency/i.test(message)) return 'LANGUAGE_NOT_SET_UP';
	}

	return 'UNKNOWN';
}
