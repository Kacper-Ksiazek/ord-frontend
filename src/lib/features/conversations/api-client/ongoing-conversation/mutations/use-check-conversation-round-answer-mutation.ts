import { createMutation } from '@tanstack/svelte-query';
import type { CheckConversationRoundAnswerRequest } from '$conversations/types';
import { httpPostCheckConversationRoundAnswer } from '../api/http-post-check-conversation-round-answer';

export function createCheckConversationRoundAnswerMutation() {
	return createMutation(() => ({
		mutationFn: (body: CheckConversationRoundAnswerRequest) =>
			httpPostCheckConversationRoundAnswer(body)
	}));
}
