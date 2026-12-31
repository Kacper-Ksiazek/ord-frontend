import type { UserLanguageProficienciesMap } from '$auth/types/api/language-proficiencies';
import { api } from '$lib/api-client/axios';

export async function httpGetLanguageProficiencies(): Promise<UserLanguageProficienciesMap> {
	const response = await api.get<UserLanguageProficienciesMap>('/api/v1/language-proficiencies');

	return response.data;
}
