import { isAxiosError } from 'axios';
import * as m from '$lib/paraglide/messages.js';

/**
 * API messages worth telling the learner more about than the caller's fallback. The API has no error
 * codes, so they are recognised by their text; what is shown is always our own translation.
 */
const KNOWN_ERRORS: { status: number; pattern: RegExp; message: () => string }[] = [
	{
		status: 400,
		pattern: /does not have any proficiency/i,
		message: m['components.utils.errors.language_not_set_up']
	},
	{
		status: 401,
		pattern: /otp code has expired/i,
		message: m['components.utils.errors.code_expired']
	},
	{
		status: 409,
		pattern: /^word already exists/i,
		message: m['components.utils.errors.word_exists']
	}
];

/** Text sent by the API. Only for telling errors apart: it is technical and always in English. */
export function readApiErrorText(error: unknown): string {
	const data: unknown = isAxiosError(error) ? error.response?.data : undefined;

	return typeof data === 'object' &&
		data !== null &&
		'message' in data &&
		typeof data.message === 'string'
		? data.message
		: '';
}

/**
 * Message for the learner about a failed request. It never contains anything the API sent, because
 * that can be a stack trace, an id or a text in another language.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
	if (error instanceof Error && !isAxiosError(error)) {
		const message = error.message.trim();

		return message.length > 0 ? message : fallback;
	}

	if (!isAxiosError(error)) {
		return fallback;
	}

	if (!error.response) {
		return error.code === 'ERR_NETWORK' ? m['components.utils.errors.network']() : fallback;
	}

	const { status } = error.response;
	const text = readApiErrorText(error);

	return (
		KNOWN_ERRORS.find((known) => known.status === status && known.pattern.test(text))?.message() ??
		fallback
	);
}
