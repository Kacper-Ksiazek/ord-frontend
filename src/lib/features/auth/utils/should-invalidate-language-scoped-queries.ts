import type { MeResponse } from '$auth/types/api/responses';
import type { LanguageName } from '$lib/types/core/domain/languages';

export function shouldInvalidateLanguageScopedQueries(
	me: MeResponse,
	previousLanguage: LanguageName | null | undefined
): boolean {
	return (
		me.selectedLearningLanguage !== undefined && me.selectedLearningLanguage !== previousLanguage
	);
}
