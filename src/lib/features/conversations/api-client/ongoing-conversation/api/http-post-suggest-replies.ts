import type {
	SuggestConversationRepliesRequest,
	SuggestedConversationReplies
} from '$conversations/types';
import { api } from '$lib/api-client/axios';

export async function httpPostSuggestReplies(
	body: SuggestConversationRepliesRequest
): Promise<SuggestedConversationReplies> {
	const response = await api.post<SuggestedConversationReplies>(
		'/api/v1/conversations/ongoing/user/suggest-replies',
		body
	);

	return response.data;
}
