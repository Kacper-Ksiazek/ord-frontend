import { describe, expect, it } from 'vitest';
import { formatGameDuration } from './format-game-duration';

describe('formatGameDuration', () => {
	describe('positive path', () => {
		it.each([
			[0, '00:00:00'],
			[65, '00:01:05'],
			[3 * 3600 + 25 * 60 + 9, '03:25:09']
		])('should format %i seconds as %s', (seconds, expected) => {
			expect(formatGameDuration(seconds)).toBe(expected);
		});
	});

	describe('edge cases', () => {
		it('should drop fractions of a second', () => {
			expect(formatGameDuration(59.9)).toBe('00:00:59');
		});

		it('should never go below zero', () => {
			expect(formatGameDuration(-5)).toBe('00:00:00');
		});

		it('should cap at two digits of hours', () => {
			expect(formatGameDuration(100 * 3600)).toBe('99:59:59');
		});
	});
});
