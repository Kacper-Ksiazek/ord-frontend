import { describe, expect, it } from 'bun:test';
import { hasWordAnswerDisplayPoints, mapApiWordAnswerPoints } from './word-answer-points';

describe('hasWordAnswerDisplayPoints', () => {
	it('should be false when points fields are missing', () => {
		expect(hasWordAnswerDisplayPoints([{ id: 'a', pointsEarned: undefined, maxPoints: undefined }])).toBe(
			false
		);
	});
});

describe('mapApiWordAnswerPoints', () => {
	it('should return null without full API payload', () => {
		expect(mapApiWordAnswerPoints([{ id: 'a', pointsEarned: 1, maxPoints: undefined }])).toBeNull();
	});

	it('should map e2e mock rows when API provides points', () => {
		const answers = [
			{ id: 'a', pointsEarned: 100, maxPoints: 200 },
			{ id: 'b', pointsEarned: 200, maxPoints: 200 },
			{ id: 'c', pointsEarned: 0, maxPoints: 200 }
		];

		const points = mapApiWordAnswerPoints(answers);

		expect(points?.get('a')).toEqual({ earned: 100, max: 200 });
		expect(points?.get('b')).toEqual({ earned: 200, max: 200 });
		expect([...(points?.values() ?? [])].reduce((sum, row) => sum + row.earned, 0)).toBe(300);
	});
});