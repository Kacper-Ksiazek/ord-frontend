import { createMutation } from '@tanstack/svelte-query';
import type { SuggestConversationRepliesRequest } from '$conversations/types';
import { httpPostSuggestReplies } from '../api/http-post-suggest-replies';

export function createSuggestRepliesMutation() {
	return createMutation(() => ({
		mutationFn: (body: SuggestConversationRepliesRequest) => httpPostSuggestReplies(body)
	}));
}
