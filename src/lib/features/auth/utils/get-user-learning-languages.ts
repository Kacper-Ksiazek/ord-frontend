import type { UserLanguageProficienciesMap } from '$auth/types/api/language-proficiencies';
import type { LanguageName } from '$lib/types/core/domain/languages';

/** Stable display order for learning languages in the sidebar switcher. */
export const LEARNING_LANGUAGE_DISPLAY_ORDER: readonly LanguageName[] = [
	'ENGLISH',
	'POLISH',
	'GERMAN',
	'FRENCH',
	'SPANISH',
	'ITALIAN',
	'NORWEGIAN',
	'RUSSIAN',
	'SLOVENIAN'
] as const;

export function getUserLearningLanguages(
	proficiencies: UserLanguageProficienciesMap | undefined
): LanguageName[] {
	if (!proficiencies) {
		return [];
	}

	const proficiencyLanguages = Object.keys(proficiencies) as LanguageName[];

	return LEARNING_LANGUAGE_DISPLAY_ORDER.filter((language) =>
		proficiencyLanguages.includes(language)
	);
}
