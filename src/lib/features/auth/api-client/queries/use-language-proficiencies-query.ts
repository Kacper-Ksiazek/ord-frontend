import { createQuery } from '@tanstack/svelte-query';
import type { UserLanguageProficienciesMap } from '$auth/types/api/language-proficiencies';
import { httpGetLanguageProficiencies } from '../api/http-get-language-proficiencies';
import { authKeys } from '../keys';

export function createLanguageProficienciesQuery() {
	return createQuery<UserLanguageProficienciesMap>(() => ({
		queryKey: authKeys.languageProficiencies(),
		queryFn: httpGetLanguageProficiencies,
		staleTime: 1000 * 60 * 5,
		retry: 1
	}));
}
