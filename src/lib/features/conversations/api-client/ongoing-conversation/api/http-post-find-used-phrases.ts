import type { FindUsedPhrasesRequest, UsedPhrases } from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostFindUsedPhrases(body: FindUsedPhrasesRequest): Promise<UsedPhrases> {
	const response = await api.post<UsedPhrases>(
		'/api/v1/conversations/ongoing/user/find-used-phrases',
		body
	);

	return response.data;
}
