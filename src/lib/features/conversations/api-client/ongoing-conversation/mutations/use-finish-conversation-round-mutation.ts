import { createMutation } from '@tanstack/svelte-query';
import type { FinishConversationRoundRequest } from '$conversations/types';
import { httpPostFinishConversationRound } from '../api/http-post-finish-conversation-round';

export function createFinishConversationRoundMutation() {
	return createMutation(() => ({
		mutationFn: (body: FinishConversationRoundRequest) => httpPostFinishConversationRound(body)
	}));
}
