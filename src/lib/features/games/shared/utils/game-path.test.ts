import { describe, expect, it } from 'vitest';
import { buildGamePath } from './build-game-path';
import { parseGameDifficulty } from './parse-game-difficulty';

describe('buildGamePath', () => {
	it('should carry a difficulty the game page can read back', () => {
		const url = new URL(buildGamePath('WORDS_TYPING', 'HARD'), 'http://localhost');

		expect(url.pathname).toBe('/challenges/words-typing');
		expect(parseGameDifficulty(url.searchParams.get('difficulty'))).toBe('HARD');
	});
});

describe('parseGameDifficulty', () => {
	it.each([null, '', 'hard', 'IMPOSSIBLE'])('should fall back to easy for %j', (value) => {
		expect(parseGameDifficulty(value)).toBe('EASY');
	});
});
