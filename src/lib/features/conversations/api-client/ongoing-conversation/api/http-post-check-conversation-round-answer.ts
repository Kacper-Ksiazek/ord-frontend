import type {
	CheckConversationRoundAnswerRequest,
	CheckedConversationRoundAnswer
} from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostCheckConversationRoundAnswer(
	body: CheckConversationRoundAnswerRequest
): Promise<CheckedConversationRoundAnswer> {
	const response = await api.post<CheckedConversationRoundAnswer>(
		'/api/v1/games/conversation-round/check-answer',
		body
	);

	return response.data;
}
