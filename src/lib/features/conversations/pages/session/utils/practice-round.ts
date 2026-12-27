import { escapeRegExp } from 'es-toolkit';
import type {
	CompactConversationMessage,
	ConversationRoundCard,
	StartedConversationRound
} from '$conversations/types';
import { collectPhrasesToUse, findPhraseForCard, includesPhrase } from './collect-phrases-to-use';
import type { PracticeProgress, PracticeResult, PracticeRound } from './practice-round.types';

export type { PracticeProgress, PracticeResult, PracticeRound } from './practice-round.types';

export const MIN_ROUND_CARDS = 3;
const MAX_ROUND_CARDS = 5;

export function createEmptyPractice(): PracticeProgress {
	return {
		round: null,
		completedCards: [],
		missedCardKeys: [],
		practicedPhrases: [],
		usedPhrases: []
	};
}

/**
 * Reads what an earlier visit stored. The previous version of the tab kept other fields under the
 * same key; only the recognised phrases still have a meaning, the rest is ignored.
 */
export function readSavedPractice(saved: unknown): PracticeProgress {
	const { round, ...lists } = (saved ?? {}) as Partial<PracticeProgress>;
	const asList = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);

	return {
		round: round && Array.isArray(round.cards) && Array.isArray(round.results) ? round : null,
		completedCards: asList(lists.completedCards),
		missedCardKeys: asList(lists.missedCardKeys),
		practicedPhrases: asList(lists.practicedPhrases),
		usedPhrases: asList(lists.usedPhrases)
	};
}

/** A phrase that occurs twice is skipped by the API: nobody can tell which one is wrong. */
function occursOnce(content: string, phrase: string): boolean {
	const wholePhrase = `(?<![\\p{L}\\p{N}])${escapeRegExp(phrase)}(?![\\p{L}\\p{N}])`;

	return [...content.matchAll(new RegExp(wholePhrase, 'gu'))].length === 1;
}

/** An estimate from what is on the screen; the API makes the final choice of cards. */
export function countReadyCards(
	messages: CompactConversationMessage[],
	completedCards: PracticeProgress['completedCards']
): number {
	const mistakes = messages.flatMap((message) =>
		message.sender === 'USER'
			? (message.analysis?.mistakes ?? []).filter(
					({ phrase, correctForm }) =>
						phrase?.trim() &&
						correctForm?.trim() &&
						phrase.trim() !== correctForm.trim() &&
						occursOnce(message.content, phrase.trim())
				)
			: []
	);
	const aiMessages = messages.filter(({ sender }) => sender === 'AI');
	/** A gap needs a sentence to cut the phrase out of. */
	const phrases = collectPhrasesToUse(messages).filter(({ phrase, meaning, tip }) =>
		[...(tip.exampleSentences ?? []), ...aiMessages.map(({ content }) => content)].some(
			(sentence) => meaning.trim() && includesPhrase(sentence, phrase)
		)
	);
	/** The other two types are made by the AI, so they do not use up any mistake or phrase. */
	const completed = completedCards.filter(
		({ type }) => type === 'FIX_MISTAKE' || type === 'FILL_GAP'
	);
	const ready = mistakes.length + phrases.length - completed.length;

	return Math.min(MAX_ROUND_CARDS, Math.max(0, ready));
}

/** The learner edits their own wrong words instead of typing them again. */
export function getInitialAnswer(card: ConversationRoundCard | undefined): string {
	return card?.type === 'FIX_MISTAKE' ? (card.phrase ?? '') : '';
}

export function createRound(
	{ gameId, instruction }: StartedConversationRound,
	startedAt: number
): PracticeRound {
	return {
		gameId,
		cards: instruction,
		results: [],
		currentIndex: 0,
		answer: getInitialAnswer(instruction[0]),
		startedAt,
		isFinished: false
	};
}

export function getMissedCards({ cards, results }: PracticeRound) {
	return cards.flatMap((card) => {
		const result = results.find(({ cardId }) => cardId === card.id);

		return result && result.score !== 'CORRECT' ? [{ card, result }] : [];
	});
}

/** The learner is looking for a phrase right now, so nothing else on the screen should suggest it. */
export function isWaitingForGap({ cards, results, currentIndex }: PracticeRound): boolean {
	const card = cards[currentIndex];

	return card?.type === 'FILL_GAP' && !results.some(({ cardId }) => cardId === card.id);
}

/** The first result is final, as in the API. */
export function recordResult(
	practice: PracticeProgress,
	result: PracticeResult,
	messages: CompactConversationMessage[]
) {
	const card = practice.round?.cards.find(({ id }) => id === result.cardId);

	if (!practice.round || !card) return;
	if (practice.round.results.some(({ cardId }) => cardId === card.id)) return;

	practice.round.results.push(result);
	practice.missedCardKeys = practice.missedCardKeys.filter((key) => key !== card.key);

	if (result.score !== 'CORRECT') {
		practice.missedCardKeys.push(card.key);

		return;
	}

	practice.completedCards.push({ key: card.key, type: card.type });

	const phrase = findPhraseForCard(collectPhrasesToUse(messages), card, result.correctAnswer);
	if (phrase) practice.practicedPhrases.push(phrase.phrase);
}

export function goToNextCard(round: PracticeRound) {
	round.currentIndex++;
	round.answer = getInitialAnswer(round.cards[round.currentIndex]);
}

/** `hh:mm:ss`, the format the games API accepts; a round left open for days stops at 99:59:59. */
export function formatRoundDuration(milliseconds: number): string {
	const MAX_SECONDS = 100 * 60 * 60 - 1;
	const seconds = Math.min(MAX_SECONDS, Math.max(0, Math.floor(milliseconds / 1000)));

	return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
		.map((part) => String(part).padStart(2, '0'))
		.join(':');
}
