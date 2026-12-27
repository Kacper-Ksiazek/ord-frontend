import { describe, expect, it } from 'vitest';
import { getTypedCharacters, type TypedInputEvent } from './get-typed-characters';

function read(data: string | null, fieldValue: string, options: TypedInputEvent = {}) {
	return getTypedCharacters(
		{ data, inputType: 'insertText', isComposing: false, ...options },
		fieldValue
	);
}

describe('getTypedCharacters', () => {
	describe('positive path', () => {
		it('should return only the new character when the field already holds a letter', () => {
			expect(read('b', 'ba')).toEqual(['b']);
		});

		it('should return every character of a pasted word', () => {
			expect(read(null, 'café', { inputType: 'insertFromPaste' })).toEqual(['c', 'a', 'f', 'é']);
		});

		it('should recognise Backspace of an on-screen keyboard', () => {
			expect(read(null, '', { inputType: 'deleteContentBackward' })).toBe('BACKSPACE');
		});
	});

	describe('edge cases', () => {
		it('should wait for the letter after a dead key', () => {
			expect(read('´', '´', { isComposing: true })).toBeNull();
			expect(read('é', 'é', { isComposing: true })).toEqual(['é']);
		});

		it('should take the last character of a composed word', () => {
			expect(read('hov', 'hov', { isComposing: true })).toEqual(['v']);
		});

		it('should join a letter and a combining accent', () => {
			expect(read('e\u0301', 'e\u0301')).toEqual(['é']);
		});

		it('should ignore other deletions', () => {
			expect(read(null, '', { inputType: 'deleteCompositionText' })).toBeNull();
		});
	});
});
