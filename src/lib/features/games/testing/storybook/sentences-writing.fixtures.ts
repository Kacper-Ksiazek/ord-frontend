import type { ReviewedSentence, SentencesWritingTopic } from '$games/types';

export const TOPICS: SentencesWritingTopic[] = [
	{ id: 't1', word: 'neighbour', topic: 'Describe someone who lives close to you.' },
	{ id: 't2', word: 'souvenir', topic: 'What do you bring home from a trip?' },
	{ id: 't3', word: 'to postpone', topic: 'Write about a plan that had to change.' }
];

/** Mocked finish payload aligned with ord-api `SentencesWritingScoring` (PR #194). */
export const REVIEWED_SENTENCE: ReviewedSentence = {
	id: 't1',
	word: 'neighbour',
	topic: 'Describe someone who lives close to you.',
	score: 270,
	maxScore: 434,
	suggestedCorrectAnswer:
		'My neighbour is a retired teacher who always waters my plants when I am away.',
	evaluationCriteria: {
		fitsTopic: true,
		correctWordUsage: { score: 10, comment: null },
		vocabulary: { score: 6, comment: '“Nice” says little. Try “helpful” or “cheerful”.' },
		answerLength: { score: 5, comment: 'Add one more detail, for example what this person does.' }
	},
	scoreBreakdown: {
		answerLengthPoints: 75,
		vocabularyPoints: 131,
		correctWordUsagePoints: 64
	}
};

export const PERFECT_SENTENCE: ReviewedSentence = {
	...REVIEWED_SENTENCE,
	score: 434,
	suggestedCorrectAnswer: null,
	evaluationCriteria: {
		fitsTopic: true,
		correctWordUsage: { score: 10, comment: null },
		vocabulary: { score: 10, comment: null },
		answerLength: { score: 10, comment: null }
	},
	scoreBreakdown: {
		answerLengthPoints: 151,
		vocabularyPoints: 218,
		correctWordUsagePoints: 65
	}
};

/** Legacy API shape: no breakdown, off topic. */
export const OFF_TOPIC_SENTENCE: ReviewedSentence = {
	...REVIEWED_SENTENCE,
	score: 0,
	scoreBreakdown: undefined,
	evaluationCriteria: { ...REVIEWED_SENTENCE.evaluationCriteria, fitsTopic: false }
};

/**
 * Mocked BUG-07 (ord-api PR #194): nonsense answer, post-processed `fitsTopic: false`,
 * rubric partial scores but gated point breakdown.
 */
export const GATED_BUG07_SENTENCE: ReviewedSentence = {
	id: 'bug07',
	word: 'paid-for',
	topic: 'Write about something you bought yourself and why you chose it.',
	score: 0,
	maxScore: 434,
	suggestedCorrectAnswer:
		'I bought a paid-for gym membership because I wanted to commit to exercising regularly.',
	evaluationCriteria: {
		fitsTopic: false,
		correctWordUsage: { score: 0, comment: null },
		vocabulary: { score: 1, comment: 'vocabulary' },
		answerLength: { score: 1, comment: 'length' }
	},
	scoreBreakdown: {
		answerLengthPoints: 0,
		vocabularyPoints: 0,
		correctWordUsagePoints: 0
	}
};
