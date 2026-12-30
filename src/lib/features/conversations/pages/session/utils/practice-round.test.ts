import { describe, expect, it } from 'vitest';
import type {
	CompactConversationMessage,
	ConversationRoundAnswerScore,
	ConversationRoundCard
} from '$conversations/types';
import {
	countReadyCards,
	createEmptyPractice,
	createRound,
	formatRoundDuration,
	getMissedCards,
	goToNextCard,
	isWaitingForGap,
	readSavedPractice,
	recordResult
} from './practice-round';

const fixCard: ConversationRoundCard = {
	id: 'fix',
	key: 'fix-key',
	type: 'FIX_MISTAKE',
	sentence: 'The weather were perfect.',
	phrase: 'The weather were',
	hint: null
};
const gapCard: ConversationRoundCard = {
	id: 'gap',
	key: 'gap-key',
	type: 'FILL_GAP',
	sentence: 'That is right ___.',
	phrase: null,
	hint: 'exactly what I like'
};

const messages: CompactConversationMessage[] = [
	{
		sender: 'AI',
		content: 'Hiking is right up my street!',
		learningTips: {
			phraseTips: [{ phrase: 'right up my street', meaning: 'exactly what I like' }],
			vocabularyTips: [{ word: 'hiking', definition: 'walking in nature' }]
		},
		createdAt: ''
	},
	{
		sender: 'USER',
		content: 'The weather were perfect.',
		analysis: { mistakes: [{ phrase: 'The weather were', correctForm: 'The weather was' }] },
		createdAt: ''
	}
];

function practiceWithRound() {
	const practice = createEmptyPractice();
	practice.round = createRound({ gameId: 'game', instruction: [fixCard, gapCard] }, 0);

	return practice;
}

const resultFor = (
	card: ConversationRoundCard,
	score: ConversationRoundAnswerScore,
	correctAnswer = 'answer'
) => ({ cardId: card.id, score, correctAnswer, feedback: null, answer: 'mine' });

describe('countReadyCards', () => {
	it('should count mistakes and phrases that are not completed yet', () => {
		expect(countReadyCards(messages, [])).toBe(3);
		expect(countReadyCards(messages, [{ key: 'a', type: 'FILL_GAP' }])).toBe(2);
	});

	it('should not subtract cards made by the AI', () => {
		expect(countReadyCards(messages, [{ key: 'a', type: 'SAY_IT_BETTER' }])).toBe(3);
	});

	it('should stay between zero and the longest round', () => {
		const completed = Array.from({ length: 9 }, (_, index) => ({
			key: String(index),
			type: 'FILL_GAP' as const
		}));

		expect(countReadyCards(messages, completed)).toBe(0);
		expect(countReadyCards([...messages, messages[1], messages[1], messages[1]], [])).toBe(5);
	});

	it('should skip mistakes that cannot become a card', () => {
		const content = 'he go so so';
		const mistakes = [
			{ phrase: 'he go' },
			{ phrase: 'he go', correctForm: 'he go' },
			{ phrase: 'not in the message', correctForm: 'x' },
			{ phrase: 'so', correctForm: 'very' }
		];

		expect(
			countReadyCards([{ sender: 'USER', content, analysis: { mistakes }, createdAt: '' }], [])
		).toBe(0);
	});
});

describe('countReadyCards for phrases', () => {
	it('should skip a phrase without a sentence or a meaning', () => {
		const phraseTips = [
			{ phrase: 'by and large', meaning: 'mostly' },
			{ phrase: 'vivid', meaning: '', exampleSentences: ['A vivid dream.'] },
			{ phrase: 'on the go', meaning: 'busy', exampleSentences: ['Always **on the go**.'] }
		];

		expect(
			countReadyCards(
				[{ sender: 'AI', content: 'Hi!', learningTips: { phraseTips }, createdAt: '' }],
				[]
			)
		).toBe(1);
	});
});

describe('round progress', () => {
	it('should start a mistake with the learner’s own words and other cards empty', () => {
		const { round } = practiceWithRound();

		expect(round?.answer).toBe('The weather were');
		if (round) goToNextCard(round);
		expect(round).toMatchObject({ currentIndex: 1, answer: '' });
	});

	it('should complete a correct card and forget that it was missed before', () => {
		const practice = practiceWithRound();
		practice.missedCardKeys = ['fix-key', 'other'];

		recordResult(practice, resultFor(fixCard, 'CORRECT'), messages);

		expect(practice.completedCards).toEqual([{ key: 'fix-key', type: 'FIX_MISTAKE' }]);
		expect(practice.missedCardKeys).toEqual(['other']);
		expect(practice.practicedPhrases).toEqual([]);
	});

	it.each(['HALF_CORRECT', 'INCORRECT'] as const)('should ask a %s card again', (score) => {
		const practice = practiceWithRound();

		recordResult(practice, resultFor(gapCard, score, 'right up my street'), messages);

		expect(practice.missedCardKeys).toEqual(['gap-key']);
		expect(practice.completedCards).toEqual([]);
		expect(practice.practicedPhrases).toEqual([]);
		expect(practice.round && getMissedCards(practice.round).map(({ card }) => card.id)).toEqual([
			'gap'
		]);
	});

	it('should remember a phrase answered correctly', () => {
		const practice = practiceWithRound();

		recordResult(practice, resultFor(gapCard, 'CORRECT', 'Right up my street'), messages);

		expect(practice.practicedPhrases).toEqual(['right up my street']);
	});

	it('should keep the first result and ignore one for another round', () => {
		const practice = practiceWithRound();

		recordResult(practice, resultFor(fixCard, 'INCORRECT'), messages);
		recordResult(practice, resultFor(fixCard, 'CORRECT'), messages);
		recordResult(practice, resultFor({ ...fixCard, id: 'unknown' }, 'CORRECT'), messages);

		expect(practice.round?.results).toHaveLength(1);
		expect(practice.completedCards).toEqual([]);
	});
});

describe('isWaitingForGap', () => {
	it('should be true only while a gap card has no result', () => {
		const practice = practiceWithRound();
		const { round } = practice;
		if (!round) throw new Error('Expected a round');

		expect(isWaitingForGap(round)).toBe(false);

		goToNextCard(round);
		expect(isWaitingForGap(round)).toBe(true);

		recordResult(practice, resultFor(gapCard, 'INCORRECT'), messages);
		expect(isWaitingForGap(round)).toBe(false);

		goToNextCard(round);
		expect(isWaitingForGap(round)).toBe(false);
	});
});

describe('readSavedPractice', () => {
	it('should restore a round with its results and typed text', () => {
		const practice = practiceWithRound();
		recordResult(practice, resultFor(fixCard, 'INCORRECT'), messages);
		if (practice.round) {
			goToNextCard(practice.round);
			practice.round.answer = 'right up';
		}

		expect(readSavedPractice(structuredClone(practice))).toEqual(practice);
	});

	it('should keep the recognised phrases stored by the previous version of the tab', () => {
		const old = {
			doneIds: ['1:he go:he goes'],
			postponedIds: [],
			activeId: null,
			answer: '',
			result: 'shown',
			feedback: '',
			usedPhrases: ['gravitate towards']
		};

		expect(readSavedPractice(old)).toEqual({
			...createEmptyPractice(),
			usedPhrases: ['gravitate towards']
		});
	});

	it.each([null, 'text', { round: { gameId: 'x' }, missedCardKeys: 'x' }])(
		'should start fresh from unusable data: %j',
		(saved) => expect(readSavedPractice(saved)).toEqual(createEmptyPractice())
	);
});

describe('formatRoundDuration', () => {
	it.each([
		[0, '00:00:00'],
		[61_900, '00:01:01'],
		[3_723_000, '01:02:03'],
		[10 ** 12, '99:59:59'],
		[-5, '00:00:00']
	])('should format %d ms as %s', (milliseconds, expected) => {
		expect(formatRoundDuration(milliseconds)).toBe(expected);
	});
});
