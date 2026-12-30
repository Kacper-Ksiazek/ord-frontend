import type { ReviewedSentence, SentencesWritingTopic } from '$games/types';

export const TOPICS: SentencesWritingTopic[] = [
	{ id: 't1', word: 'neighbour', topic: 'Describe someone who lives close to you.' },
	{ id: 't2', word: 'souvenir', topic: 'What do you bring home from a trip?' },
	{ id: 't3', word: 'to postpone', topic: 'Write about a plan that had to change.' }
];

export const REVIEWED_SENTENCE: ReviewedSentence = {
	id: 't1',
	word: 'neighbour',
	topic: 'Describe someone who lives close to you.',
	score: 281,
	maxScore: 433,
	suggestedCorrectAnswer:
		'My neighbour is a retired teacher who always waters my plants when I am away.',
	evaluationCriteria: {
		fitsTopic: true,
		correctWordUsage: { score: 10, comment: null },
		vocabulary: { score: 6, comment: '“Nice” says little. Try “helpful” or “cheerful”.' },
		answerLength: { score: 5, comment: 'Add one more detail, for example what this person does.' }
	}
};

export const PERFECT_SENTENCE: ReviewedSentence = {
	...REVIEWED_SENTENCE,
	score: 433,
	suggestedCorrectAnswer: null,
	evaluationCriteria: {
		fitsTopic: true,
		correctWordUsage: { score: 10, comment: null },
		vocabulary: { score: 10, comment: null },
		answerLength: { score: 10, comment: null }
	}
};

export const OFF_TOPIC_SENTENCE: ReviewedSentence = {
	...REVIEWED_SENTENCE,
	score: 0,
	evaluationCriteria: { ...REVIEWED_SENTENCE.evaluationCriteria, fitsTopic: false }
};
