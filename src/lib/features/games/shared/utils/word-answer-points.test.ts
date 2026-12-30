import { describe, expect, it } from 'vitest';
import { distributeWordAnswerPoints, getWordAnswerWage } from './word-answer-points';

describe('getWordAnswerWage', () => {
	it('should treat a blank answer as zero points', () => {
		expect(getWordAnswerWage({ score: 'INCORRECT', userAnswer: null })).toBe(0);
		expect(getWordAnswerWage({ score: 'CORRECT', userAnswer: '   ' })).toBe(0);
	});
});

describe('distributeWordAnswerPoints', () => {
	it('should match the e2e mock totals for three answers', () => {
		const answers = [
			{ id: 'a', expectedAnswer: 'café', userAnswer: 'cafe', score: 'HALF_CORRECT' as const },
			{ id: 'b', expectedAnswer: 'cat', userAnswer: 'cat', score: 'CORRECT' as const },
			{ id: 'c', expectedAnswer: 'mother-in-law', userAnswer: null, score: 'INCORRECT' as const }
		];

		const points = distributeWordAnswerPoints(answers, 600, 300);

		expect(points.get('a')).toEqual({ earned: 100, max: 200 });
		expect(points.get('b')).toEqual({ earned: 200, max: 200 });
		expect(points.get('c')).toEqual({ earned: 0, max: 200 });

		const sum = [...points.values()].reduce((total, row) => total + row.earned, 0);
		expect(sum).toBe(300);
	});

	it('should make per-answer points sum to the game total score', () => {
		const answers = Array.from({ length: 7 }, (_, index) => ({
			id: `q${index}`,
			score: index < 2 ? ('CORRECT' as const) : index < 4 ? ('HALF_CORRECT' as const) : ('INCORRECT' as const),
			userAnswer: index === 4 ? null : 'word'
		}));

		const totalScore = 257;

		const points = distributeWordAnswerPoints(answers, 600, totalScore);
		const sum = [...points.values()].reduce((total, row) => total + row.earned, 0);

		expect(sum).toBe(totalScore);
	});
});