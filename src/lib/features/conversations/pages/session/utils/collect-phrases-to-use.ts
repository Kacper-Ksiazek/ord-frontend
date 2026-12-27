import type { CompactConversationMessage, ConversationRoundCard } from '$conversations/types';
import type { PhraseToUse } from './collect-phrases-to-use.types';

export type { PhraseToUse } from './collect-phrases-to-use.types';

/** How many phrases to suggest at once; more would be a list to work through, not a nudge. */
const SUGGESTED_PHRASES_COUNT = 3;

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

/** Phrases to suggest above the message field: not used yet, the ones just practised first. */
export function suggestPhrases(
	messages: CompactConversationMessage[],
	{ usedPhrases, practicedPhrases }: { usedPhrases: string[]; practicedPhrases: string[] }
): PhraseToUse[] {
	const practiced = new Set(practicedPhrases.map(toSearchable));
	const getRank = ({ phrase }: PhraseToUse) => (practiced.has(toSearchable(phrase)) ? 0 : 1);

	return collectPhrasesToUse(messages, usedPhrases)
		.filter(({ isUsed }) => !isUsed)
		.toSorted((a, b) => getRank(a) - getRank(b))
		.slice(0, SUGGESTED_PHRASES_COUNT);
}

/** The gap may hold another form of the phrase, so the meaning shown on the card also identifies it. */
export function findPhraseForCard(
	phrases: PhraseToUse[],
	{ type, hint }: ConversationRoundCard,
	correctAnswer: string
): PhraseToUse | undefined {
	if (type !== 'FILL_GAP') return undefined;

	const answer = toSearchable(correctAnswer);

	return (
		phrases.find(({ phrase }) => toSearchable(phrase) === answer) ??
		phrases.find(({ meaning }) => hint && meaning.trim() === hint.trim())
	);
}
