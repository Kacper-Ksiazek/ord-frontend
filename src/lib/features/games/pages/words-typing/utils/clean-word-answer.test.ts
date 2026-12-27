import { describe, expect, it } from 'vitest';
import { cleanWordAnswer } from './clean-word-answer';

describe('cleanWordAnswer', () => {
	describe('positive path', () => {
		it('should trim the answer and keep inner spaces, hyphens and case', () => {
			expect(cleanWordAnswer('  Mother-in-law to be ', '******-**-*** ** **')).toBe(
				'Mother-in-law to be'
			);
		});

		it('should join a letter and its accent into one character', () => {
			expect(cleanWordAnswer('cafe\u0301', '****')).toBe('caf\u00e9');
		});
	});

	describe('edge cases', () => {
		it('should use the apostrophe of the expected word', () => {
			expect(cleanWordAnswer('don’t', "***'*")).toBe("don't");
			expect(cleanWordAnswer("don't", '***’*')).toBe('don’t');
		});

		it('should return an empty string for whitespace', () => {
			expect(cleanWordAnswer('   ', '***')).toBe('');
		});
	});
});
