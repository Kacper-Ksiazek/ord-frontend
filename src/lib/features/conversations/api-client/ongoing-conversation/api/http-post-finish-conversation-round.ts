import type {
	FinishConversationRoundRequest,
	FinishedConversationRound
} from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostFinishConversationRound(
	body: FinishConversationRoundRequest
): Promise<FinishedConversationRound> {
	const response = await api.post<FinishedConversationRound>(
		'/api/v1/games/conversation-round/finish',
		body
	);

	return response.data;
}
