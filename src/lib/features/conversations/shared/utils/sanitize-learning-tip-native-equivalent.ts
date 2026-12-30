const SLASH_SPLIT = /\s*\/\s*/;
const WHITESPACE = /\s+/;

function stripBoldMarkup(text: string): string {
	return text.replaceAll('**', '');
}

function countWords(text: string): number {
	return text.split(WHITESPACE).filter((part) => part.length > 0).length;
}

function countSentences(text: string): number {
	const terminators = (text.match(/[.?!]/g) ?? []).length;

	return Math.max(1, terminators);
}

function endsLikeSentence(text: string): boolean {
	const last = text.at(-1);

	return last === '.' || last === '?' || last === '!';
}

/**
 * Drops AI-produced `nativeLanguageEquivalent` values that do not translate the quoted phrase
 * (e.g. concatenated example-sentence translations or fragment glosses of a long phrase).
 */
export function sanitizeLearningTipNativeEquivalent(
	phrase: string,
	exampleSentences: string[] | undefined,
	nativeLanguageEquivalent: string | undefined
): string {
	const native = nativeLanguageEquivalent?.trim() ?? '';
	if (!native) return native;

	const parts = native
		.split(SLASH_SPLIT)
		.map((part) => part.trim())
		.filter(Boolean);
	const examples = (exampleSentences ?? [])
		.map((sentence) => stripBoldMarkup(sentence).trim())
		.filter(Boolean);

	if (parts.length >= 2 && examples.length > 0 && parts.length === examples.length) {
		return '';
	}

	const phraseSentenceCount = countSentences(phrase);
	const translatedSentenceLikeParts = parts.filter(endsLikeSentence).length;
	if (parts.length >= 2 && phraseSentenceCount <= 1 && translatedSentenceLikeParts >= 2) {
		return '';
	}

	const phraseWords = countWords(phrase);
	if (phraseWords >= 8) {
		const maxPartWords = Math.max(...parts.map(countWords));
		if (maxPartWords < phraseWords / 2) {
			return '';
		}
	}

	return native;
}
