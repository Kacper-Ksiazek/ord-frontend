import { SSEStreamError } from '$lib/api-client/utils/sse-stream-error';
import * as m from '$lib/paraglide/messages.js';

/** User-facing message when explain-phrase (or its stream) fails. */
export function getExplainStreamErrorMessage(error: unknown): string {
	if (error instanceof SSEStreamError) {
		if (error.status === 400 || error.status === 422) {
			return m['features.ai-explainer.explain-popover.error']();
		}

		if (error.status >= 500) {
			return m['components.utils.errors.try_again_later']();
		}

		return m['components.utils.errors.try_again_later']();
	}

	return m['components.utils.errors.network']();
}
