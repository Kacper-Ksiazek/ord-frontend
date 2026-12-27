import { createMutation } from '@tanstack/svelte-query';
import type { StartGameRequest } from '$games/types';
import { httpPostStartCrosswordGame } from '../api/http-post-start-crossword-game';

export function createStartCrosswordGameMutation() {
	return createMutation(() => ({
		mutationFn: (body: StartGameRequest) => httpPostStartCrosswordGame(body),
		networkMode: 'always'
	}));
}
