import { createMutation, useQueryClient } from '@tanstack/svelte-query';
import type { FinishCrosswordGameRequest } from '$games/types';
import { invalidateQueriesAfterGame } from '../../utils/invalidate-queries-after-game';
import { httpPostFinishCrosswordGame } from '../api/http-post-finish-crossword-game';

export function createFinishCrosswordGameMutation() {
	const queryClient = useQueryClient();

	return createMutation(() => ({
		mutationFn: (body: FinishCrosswordGameRequest) => httpPostFinishCrosswordGame(body),
		networkMode: 'always',
		onSuccess: () => invalidateQueriesAfterGame(queryClient)
	}));
}
