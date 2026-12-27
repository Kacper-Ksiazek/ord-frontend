import type { ConversationRoundCard } from '$conversations/types';

const GAP = '___';

/** The text around the learner's mistake or the gap; null when the exercise asks for a whole sentence. */
export function splitSentence({ type, sentence, phrase }: ConversationRoundCard) {
	const marked = type === 'FILL_GAP' ? GAP : type === 'FIX_MISTAKE' ? phrase : null;
	const start = marked ? sentence.indexOf(marked) : -1;

	if (!marked || start === -1) return null;

	return { before: sentence.slice(0, start), after: sentence.slice(start + marked.length) };
}
