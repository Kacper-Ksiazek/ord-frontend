/**
 * Prepares a typed answer for the API, which compares it letter by letter: phones type `’` for `'` and
 * pasted accents can be two characters, and neither should count as a mistake.
 *
 * @param maskedWord the word with hidden letters as `*`; its apostrophes are visible
 */
export function cleanWordAnswer(answer: string, maskedWord: string): string {
	return answer
		.trim()
		.normalize('NFC')
		.replace(/['’]/g, maskedWord.includes('’') ? '’' : "'");
}
