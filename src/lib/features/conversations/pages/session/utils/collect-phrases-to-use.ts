import type { CompactConversationMessage } from '$conversations/types';
import type { PhraseToUse } from './collect-phrases-to-use.types';

export type { PhraseToUse } from './collect-phrases-to-use.types';

/** How many phrases to suggest at once; more would be a list to work through, not a nudge. */
export const SUGGESTED_PHRASES_COUNT = 3;

/** Padded with spaces, so that `includes` only matches whole words. */
function toSearchable(text: string): string {
	const words = text
		.replace(/[‘’ʼ]/g, "'")
		.toLocaleLowerCase()
		.match(/[\p{L}\p{M}\p{N}'-]+/gu);

	return words ? ` ${words.join(' ')} ` : '';
}

/** Whether the phrase is in the text word for word, ignoring case and punctuation. */
export function includesPhrase(text: string, phrase: string): boolean {
	const searchablePhrase = toSearchable(phrase);

	return searchablePhrase !== '' && toSearchable(text).includes(searchablePhrase);
}

/**
 * Phrases and words from the AI's messages, the latest message first.
 * `recognizedPhrases` were found by the AI in a form that a plain text search misses.
 */
export function collectPhrasesToUse(
	messages: CompactConversationMessage[],
	recognizedPhrases: string[] = []
): PhraseToUse[] {
	const recognized = new Set(recognizedPhrases);
	const phrases = new Map<string, PhraseToUse>();
	let laterUserText = '';

	for (const message of messages.toReversed()) {
		if (message.sender === 'USER') {
			laterUserText += toSearchable(message.content);
			continue;
		}

		const tips = [
			...(message.learningTips?.phraseTips ?? []).map((tip) => ({
				type: 'PHRASES' as const,
				tip,
				phrase: tip.phrase?.trim() ?? '',
				meaning: tip.meaning ?? ''
			})),
			...(message.learningTips?.vocabularyTips ?? []).map((tip) => ({
				type: 'VOCABULARY' as const,
				tip,
				phrase: tip.word?.trim() ?? '',
				meaning: tip.definition ?? ''
			}))
		];

		for (const tip of tips) {
			const key = toSearchable(tip.phrase);
			if (!key) continue;

			const isUsed = laterUserText.includes(key) || recognized.has(tip.phrase);
			const known = phrases.get(key);

			if (known) known.isUsed ||= isUsed;
			else phrases.set(key, { ...tip, isUsed });
		}
	}

	return [...phrases.values()];
}
