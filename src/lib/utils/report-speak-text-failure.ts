import { toast } from '$lib/components/utils/toast';
import * as m from '$lib/paraglide/messages.js';
import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
import { SpeakTextCanceledError } from '$lib/utils/speak-text';

/** User-facing message for a failed TTS request or playback. */
export function speakTextErrorMessage(error: unknown): string | null {
	if (error instanceof SpeakTextCanceledError) {
		return null;
	}

	const fallback = m['components.utils.tts.playback_error']();

	if (error instanceof Error) {
		if (error.message === 'Request failed' || error.message === 'Playback failed') {
			return fallback;
		}

		return error.message.trim().length > 0 ? error.message : fallback;
	}

	return getApiErrorMessage(error, fallback);
}

/** Shows a localized toast (and optional inline hint) when TTS fails. */
export function reportSpeakTextFailure(
	error: unknown,
	showInlineError?: (message: string) => void
): void {
	const message = speakTextErrorMessage(error);

	if (!message) {
		return;
	}

	toast.error(message);
	showInlineError?.(message);
}
