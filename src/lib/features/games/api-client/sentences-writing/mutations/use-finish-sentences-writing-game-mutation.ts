import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import type { FinishSentencesWritingGameRequest } from '$games/types';
import { invalidateQueriesAfterGame } from '../../utils/invalidate-queries-after-game';
import { httpPostFinishSentencesWritingGame } from '../api/http-post-finish-sentences-writing-game';

export function createFinishSentencesWritingGameMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: (body: FinishSentencesWritingGameRequest) => httpPostFinishSentencesWritingGame(body),
		networkMode: 'always',
		onSuccess: () => invalidateQueriesAfterGame(queryClient)
	}));
}
