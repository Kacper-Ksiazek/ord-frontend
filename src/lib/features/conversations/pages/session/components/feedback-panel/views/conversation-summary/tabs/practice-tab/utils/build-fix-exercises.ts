import {
	CONVERSATION_MESSAGE_MISTAKE_SEVERITY_LEVEL_MAP,
	type CompactConversationMessage,
	type ConversationMessageMistake
} from '$conversations/types';
import type { FixExercise } from './build-fix-exercises.types';

export type { FixExercise } from './build-fix-exercises.types';

const SENTENCE_END = /[.!?…。！？\n]/;
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/** Prefers a whole-word match, so a short phrase like "a" is not found inside another word. */
function findPhrase(content: string, phrase: string): number {
	if (!phrase) return -1;

	const first = content.indexOf(phrase);

	for (let start = first; start !== -1; start = content.indexOf(phrase, start + 1)) {
		const previous = content[start - 1] ?? '';
		const next = content[start + phrase.length] ?? '';

		if (!WORD_CHARACTER.test(previous) && !WORD_CHARACTER.test(next)) return start;
	}

	return first;
}

function getSurroundingSentence(content: string, phrase: string) {
	const phraseStart = findPhrase(content, phrase);

	if (phraseStart === -1) return { before: '', after: '' };

	const phraseEnd = phraseStart + phrase.length;

	let start = phraseStart;
	while (start > 0 && !SENTENCE_END.test(content[start - 1])) start--;

	let end = phraseEnd;
	if (!SENTENCE_END.test(phrase.slice(-1))) {
		while (end < content.length && !SENTENCE_END.test(content[end])) end++;
		if (end < content.length) end++;
	}

	return {
		before: content.slice(start, phraseStart).trimStart(),
		after: content.slice(phraseEnd, end).trimEnd()
	};
}

/** Leaves one thing to fix per exercise, so the shown answer never contains another mistake. */
function correctOtherMistakes(text: string, others: ConversationMessageMistake[]): string {
	return others.reduce((result, { phrase, correctForm }) => {
		const start = phrase?.trim() ? findPhrase(result, phrase.trim()) : -1;

		if (start === -1 || !phrase || !correctForm) return result;

		return `${result.slice(0, start)}${correctForm.trim()}${result.slice(start + phrase.trim().length)}`;
	}, text);
}

/** Turns the mistakes found so far into exercises, the most serious ones first. */
export function buildFixExercises(messages: CompactConversationMessage[]): FixExercise[] {
	const exercises = messages.flatMap((message, messageOrder) => {
		if (message.sender !== 'USER') return [];

		/** The API returns mistakes in no particular order, so neither order nor ids can rely on it. */
		const mistakes = (message.analysis?.mistakes ?? []).toSorted(
			(a, b) =>
				findPhrase(message.content, a.phrase?.trim() ?? '') -
				findPhrase(message.content, b.phrase?.trim() ?? '')
		);

		return mistakes.flatMap<FixExercise>((mistake) => {
			const phrase = mistake.phrase?.trim();
			const correctForm = mistake.correctForm?.trim();

			if (!phrase || !correctForm || phrase === correctForm) return [];

			const others = mistakes.filter((other) => other !== mistake);
			const { before, after } = getSurroundingSentence(message.content, phrase);

			return [
				{
					id: `${messageOrder}:${phrase}:${correctForm}`,
					mistake,
					phrase,
					correctForm,
					before: correctOtherMistakes(before, others),
					after: correctOtherMistakes(after, others)
				}
			];
		});
	});

	const getSeverityLevel = ({ mistake }: FixExercise) =>
		CONVERSATION_MESSAGE_MISTAKE_SEVERITY_LEVEL_MAP[mistake.severity ?? 'MINOR'];

	return exercises.toSorted((a, b) => getSeverityLevel(b) - getSeverityLevel(a));
}
