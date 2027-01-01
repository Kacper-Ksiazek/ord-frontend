import type { LanguageName } from '$lib/types/core/domain/languages';

const LANGUAGE_TO_BCP47: Record<LanguageName, string> = {
	ENGLISH: 'en',
	POLISH: 'pl',
	GERMAN: 'de',
	FRENCH: 'fr',
	SPANISH: 'es',
	ITALIAN: 'it',
	NORWEGIAN: 'no',
	RUSSIAN: 'ru',
	SLOVENIAN: 'sl'
};

/** HTML `lang` for headwords and definitions in the learning language. */
export function languageNameToBcp47(language: LanguageName): string {
	return LANGUAGE_TO_BCP47[language];
}
