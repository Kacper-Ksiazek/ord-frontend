import { createMutation } from '@tanstack/svelte-query';
import type { StartConversationRoundRequest } from '$conversations/types';
import { httpPostStartConversationRound } from '../api/http-post-start-conversation-round';

export function createStartConversationRoundMutation() {
	return createMutation(() => ({
		mutationFn: (body: StartConversationRoundRequest) => httpPostStartConversationRound(body)
	}));
}
