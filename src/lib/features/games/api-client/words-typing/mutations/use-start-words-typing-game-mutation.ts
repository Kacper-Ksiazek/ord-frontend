import { createMutation } from '@tanstack/svelte-query';
import type { StartGameRequest } from '$games/types';
import { httpPostStartWordsTypingGame } from '../api/http-post-start-words-typing-game';

export function createStartWordsTypingGameMutation() {
	return createMutation(() => ({
		mutationFn: (body: StartGameRequest) => httpPostStartWordsTypingGame(body),
		networkMode: 'always'
	}));
}
