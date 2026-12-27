import { describe, expect, it } from 'vitest';
import { addSkippedSeparators, fillPattern } from './fill-pattern';

const show = (pattern: string, typed: string) =>
	fillPattern(pattern, typed)
		.map(({ character }) => character || '_')
		.join('');

describe('fillPattern', () => {
	it('puts the typed letters in the pattern and keeps the given ones', () => {
		expect(show('**-***', '')).toBe('__-___');
		expect(show('d**', '')).toBe('d__');
		expect(show('**-***', 'in-l')).toBe('in-l__');
	});

	it('shows letters that do not fit instead of dropping them', () => {
		expect(show('***', 'catss')).toBe('catss');
	});
});

describe('addSkippedSeparators', () => {
	it('adds what stands before the typed letter', () => {
		expect(addSkippedSeparators('**-***', 'in', 'inl')).toBe('in-l');
		expect(addSkippedSeparators('** ****', 'go', 'got')).toBe('go t');
	});

	it('leaves the text alone when the separator is typed, removed, pasted or not needed', () => {
		expect(addSkippedSeparators('**-***', 'in', 'in-')).toBe('in-');
		expect(addSkippedSeparators('**-***', 'in-l', 'in-')).toBe('in-');
		expect(addSkippedSeparators('**-***', '', 'in-law')).toBe('in-law');
		expect(addSkippedSeparators('***', 'ca', 'cat')).toBe('cat');
	});
});
