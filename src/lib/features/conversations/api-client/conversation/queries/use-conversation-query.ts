import { createQuery } from '@tanstack/svelte-query';
import type { ConversationDTO } from '$conversations/types';
import { httpGetConversation } from '../api/http-get-conversation';
import { conversationKeys } from '../keys';

export function createConversationQuery(id?: string) {
	return createQuery<ConversationDTO>(() => ({
		queryKey: conversationKeys.detail(id ?? ''),
		queryFn: () => httpGetConversation(id ?? ''),
		enabled: !!id,
		staleTime: 0,
		refetchOnMount: 'always',
		/** Fresh data restarts the open session, which would lose the draft and requests in progress. */
		refetchOnWindowFocus: false,
		refetchOnReconnect: false
	}));
}
