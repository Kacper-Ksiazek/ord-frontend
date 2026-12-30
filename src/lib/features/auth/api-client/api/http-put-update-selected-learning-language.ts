import type { MeResponse } from '$auth/types/api/responses';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import { api } from '$lib/api-client/axios';

export async function httpPutUpdateSelectedLearningLanguage(
	body: UpdateSelectedLearningLanguageBody
): Promise<MeResponse> {
	const response = await api.put<MeResponse>('/api/v1/users/me/selected-learning-language', body);

	return response.data;
}
