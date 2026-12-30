import { escapeRegExp } from 'es-toolkit';

const WORD_CHARACTER = '\\p{L}\\p{M}\\p{N}';

/**
 * Whether `word` stands in `text` exactly as given, ignoring case. `false` does not mean a mistake:
 * the learner may have used another form of the word.
 */
export function containsWord(text: string, word: string): boolean {
	const normalizedWord = normalize(word);

	if (normalizedWord === '') return false;

	const pattern = `(?:^|[^${WORD_CHARACTER}])${escapeRegExp(normalizedWord)}(?:$|[^${WORD_CHARACTER}])`;

	return new RegExp(pattern, 'u').test(normalize(text));
}

/** Phones type curly apostrophes, and a phrase may be split by a line break. */
function normalize(value: string): string {
	return value.normalize('NFC').toLowerCase().replaceAll('’', "'").replace(/\s+/g, ' ').trim();
}
