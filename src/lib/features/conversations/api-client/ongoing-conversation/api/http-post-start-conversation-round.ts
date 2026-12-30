import type { StartConversationRoundRequest, StartedConversationRound } from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostStartConversationRound(
	body: StartConversationRoundRequest
): Promise<StartedConversationRound> {
	const response = await api.post<StartedConversationRound>(
		'/api/v1/games/conversation-round/start',
		body
	);

	return response.data;
}
