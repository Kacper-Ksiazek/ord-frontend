import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import type { FinishWordsTypingGameRequest } from '$games/types';
import { invalidateQueriesAfterGame } from '../../utils/invalidate-queries-after-game';
import { httpPostFinishWordsTypingGame } from '../api/http-post-finish-words-typing-game';

export function createFinishWordsTypingGameMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: (body: FinishWordsTypingGameRequest) => httpPostFinishWordsTypingGame(body),
		networkMode: 'always',
		onSuccess: () => invalidateQueriesAfterGame(queryClient)
	}));
}
