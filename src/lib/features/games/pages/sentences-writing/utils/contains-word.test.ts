import { describe, expect, it } from 'vitest';
import { containsWord } from './contains-word';

describe('containsWord', () => {
	describe('positive path', () => {
		it.each([
			['The cat sleeps.', 'cat'],
			['Cat!', 'cat'],
			['My “cat”, of course', 'cat'],
			['Żółw je sałatę', 'żółw'],
			['She is well-known here', 'well-known']
		])('should find the word in %j', (text, word) => {
			expect(containsWord(text, word)).toBe(true);
		});
	});

	describe('negative path', () => {
		it.each([
			['The dog sleeps.', 'cat'],
			['A new category', 'cat'],
			['Größe', 'grö'],
			['', 'cat']
		])('should not find the word in %j', (text, word) => {
			expect(containsWord(text, word)).toBe(false);
		});
	});

	describe('edge cases', () => {
		it('should find a phrase split by a line break', () => {
			expect(containsWord('I never give\nup.', 'give up')).toBe(true);
		});

		it('should treat curly and straight apostrophes as the same', () => {
			expect(containsWord('Five o’clock', "o'clock")).toBe(true);
		});

		it('should match composed and decomposed letters', () => {
			expect(containsWord('A cafe\u0301 nearby', 'caf\u00e9')).toBe(true);
		});

		it('should read special characters literally', () => {
			expect(containsWord('I write C++ daily', 'c++')).toBe(true);
			expect(containsWord('I write ccc daily', 'c.c')).toBe(false);
		});

		it('should not find an empty word', () => {
			expect(containsWord('Anything', ' ')).toBe(false);
		});
	});
});
