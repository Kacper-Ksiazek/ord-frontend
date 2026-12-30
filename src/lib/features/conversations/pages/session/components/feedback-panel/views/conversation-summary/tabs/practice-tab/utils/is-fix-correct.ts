import type { FixExercise } from './build-fix-exercises.types';

function normalize(text: string): string {
	return text
		.normalize('NFC')
		.replace(/[‘’ʼ]/g, "'")
		.replace(/[“”„]/g, '"')
		.replace(/\s+/g, ' ')
		.trim();
}

/** Ignores letter case and punctuation, but keeps apostrophes and hyphens: "its" is not "it's". */
function normalizeLoosely(text: string): string {
	return normalize(
		normalize(text)
			.replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
			.toLocaleLowerCase()
	);
}

/** Accepts the corrected phrase alone or the whole corrected sentence. */
export function isFixCorrect(
	answer: string,
	{
		phrase,
		correctForm,
		before,
		after
	}: Pick<FixExercise, 'phrase' | 'correctForm' | 'before' | 'after'>
): boolean {
	/** When case or punctuation is the mistake itself, ignoring it would accept the wrong answer. */
	const isAboutCaseOrPunctuation = normalizeLoosely(phrase) === normalizeLoosely(correctForm);
	const toComparable = isAboutCaseOrPunctuation ? normalize : normalizeLoosely;

	return [correctForm, `${before}${correctForm}${after}`].some(
		(expected) => toComparable(expected) === toComparable(answer)
	);
}
