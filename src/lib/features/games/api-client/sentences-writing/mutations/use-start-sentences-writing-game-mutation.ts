import { createMutation } from '@tanstack/svelte-query';
import type { StartGameRequest } from '$games/types';
import { httpPostStartSentencesWritingGame } from '../api/http-post-start-sentences-writing-game';

export function createStartSentencesWritingGameMutation() {
	return createMutation(() => ({
		mutationFn: (body: StartGameRequest) => httpPostStartSentencesWritingGame(body),
		networkMode: 'always'
	}));
}
