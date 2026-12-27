import type { StartGameRequest, StartedWordsTypingGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostStartWordsTypingGame(
	body: StartGameRequest
): Promise<StartedWordsTypingGame> {
	const response = await api.post<StartedWordsTypingGame>('/api/v1/games/words-typing/start', body);

	return response.data;
}
