const HIDDEN_LETTER = '*';

export interface PatternSlot {
	character: string;
	/** Written by the learner, given by the pattern, or still empty. */
	kind: 'typed' | 'given' | 'empty';
}

/** The pattern with the typed text in it. Text longer than the pattern keeps going after its end. */
export function fillPattern(pattern: string, typed: string): PatternSlot[] {
	const typedCharacters = [...typed];
	const patternCharacters = [...pattern];
	const length = Math.max(typedCharacters.length, patternCharacters.length);

	return Array.from({ length }, (_, index) => {
		const typedCharacter = typedCharacters[index];
		const patternCharacter = patternCharacters[index];

		if (typedCharacter !== undefined) return { character: typedCharacter, kind: 'typed' };
		if (patternCharacter !== HIDDEN_LETTER) return { character: patternCharacter, kind: 'given' };

		return { character: '', kind: 'empty' };
	});
}

/** Adds the space, hyphen or apostrophe that comes before the letter just typed at the end. */
export function addSkippedSeparators(pattern: string, previous: string, next: string): string {
	const isLetterAdded = next.length === previous.length + 1 && next.startsWith(previous);
	if (!isLetterAdded) return next;

	const letter = next.slice(previous.length);
	if (!/[\p{L}\p{N}]/u.test(letter)) return next;

	const separators = /^[^\p{L}\p{N}*]+/u.exec(pattern.slice(previous.length))?.[0] ?? '';

	return previous + separators + letter;
}
