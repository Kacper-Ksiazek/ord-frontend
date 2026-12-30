import { describe, expect, it } from 'vitest';
import type { ReviewedSentence } from '$games/types';
import {
	getSentencesWritingCriterionMaxPoints,
	getCriterionPointsRows,
	showsGatedPointsHint,
	sumScoreBreakdown
} from './sentences-writing-score-breakdown';

const REVIEWED_WITH_BREAKDOWN: ReviewedSentence = {
	id: 't1',
	word: 'neighbour',
	topic: 'Describe someone who lives close to you.',
	score: 270,
	maxScore: 434,
	suggestedCorrectAnswer: null,
	evaluationCriteria: {
		fitsTopic: true,
		correctWordUsage: { score: 10, comment: null },
		vocabulary: { score: 6, comment: null },
		answerLength: { score: 5, comment: null }
	},
	scoreBreakdown: {
		answerLengthPoints: 75,
		vocabularyPoints: 131,
		correctWordUsagePoints: 64
	}
};

const GATED_BUG07: ReviewedSentence = {
	id: 'bug07',
	word: 'paid-for',
	topic: 'Write about something you bought yourself and why you chose it.',
	score: 0,
	maxScore: 434,
	suggestedCorrectAnswer: null,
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

describe('getSentencesWritingCriterionMaxPoints', () => {
	it('sums to topic max for 434/433 caps', () => {
		for (const maxScore of [434, 433]) {
			const max = getSentencesWritingCriterionMaxPoints(maxScore);
			expect(sumScoreBreakdown(max)).toBe(maxScore);
		}
	});
});

describe('getCriterionPointsRows', () => {
	it('returns null without API breakdown', () => {
		expect(getCriterionPointsRows({ maxScore: 433, scoreBreakdown: undefined })).toBeNull();
	});

	it('maps breakdown keys to earned and max', () => {
		const rows = getCriterionPointsRows(REVIEWED_WITH_BREAKDOWN);
		expect(rows).not.toBeNull();
		if (!rows) {
			return;
		}
		expect(rows.reduce((sum, row) => sum + row.earned, 0)).toBe(REVIEWED_WITH_BREAKDOWN.score);
	});
});

describe('showsGatedPointsHint', () => {
	it('is true for BUG-07 mocked gated answer', () => {
		expect(showsGatedPointsHint(GATED_BUG07)).toBe(true);
	});
});
