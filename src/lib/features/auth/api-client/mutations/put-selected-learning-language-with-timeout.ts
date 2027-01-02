import type { MeResponse } from '$auth/types/api/responses';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import { httpPutUpdateSelectedLearningLanguage } from '../api/http-put-update-selected-learning-language';

export const DEFAULT_SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS = 10_000;

export async function putSelectedLearningLanguageWithTimeout(
	body: UpdateSelectedLearningLanguageBody,
	options: {
		timeoutMs?: number;
		timeoutMessage: string;
		signal?: AbortSignal;
	}
): Promise<MeResponse> {
	const timeoutMs = options.timeoutMs ?? DEFAULT_SELECTED_LEARNING_LANGUAGE_PUT_TIMEOUT_MS;
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

	const abortFromParent = () => controller.abort();
	options.signal?.addEventListener('abort', abortFromParent, { once: true });

	try {
		return await httpPutUpdateSelectedLearningLanguage(body, controller.signal);
	} catch (error) {
		if (controller.signal.aborted) {
			throw new Error(options.timeoutMessage);
		}

		throw error;
	} finally {
		clearTimeout(timeoutId);
		options.signal?.removeEventListener('abort', abortFromParent);
	}
}
