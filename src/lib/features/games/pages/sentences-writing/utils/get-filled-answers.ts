import type { SentencesWritingAnswers } from '$games/types';

/** Trimmed answers without the empty ones: the API counts a missing topic as not answered. */
export function getFilledAnswers(drafts: SentencesWritingAnswers): SentencesWritingAnswers {
	return Object.fromEntries(
		Object.entries(drafts)
			.map(([topicId, text]) => [topicId, text.trim()])
			.filter(([, text]) => text !== '')
	);
}
