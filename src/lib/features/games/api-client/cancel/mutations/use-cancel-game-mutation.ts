import { createMutation } from '@tanstack/svelte-query';
import type { CancelGameRequest } from '$games/types';
import { httpPostCancelGame } from '../api/http-post-cancel-game';

type CancelGameInput = CancelGameRequest & { gameId: string };

export function createCancelGameMutation() {
	return createMutation(() => ({
		mutationFn: ({ gameId, duration }: CancelGameInput) => httpPostCancelGame(gameId, { duration })
	}));
}
