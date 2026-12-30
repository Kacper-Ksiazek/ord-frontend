import type { FinishWordsTypingGameRequest, FinishedWordsTypingGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostFinishWordsTypingGame(
	body: FinishWordsTypingGameRequest
): Promise<FinishedWordsTypingGame> {
	const response = await api.post<FinishedWordsTypingGame>(
		'/api/v1/games/words-typing/finish',
		body
	);

	return response.data;
}
