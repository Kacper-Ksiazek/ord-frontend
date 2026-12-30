import type { StartGameRequest, StartedSentencesWritingGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostStartSentencesWritingGame(
	body: StartGameRequest
): Promise<StartedSentencesWritingGame> {
	const response = await api.post<StartedSentencesWritingGame>(
		'/api/v1/games/sentences-writing/start',
		body
	);

	return response.data;
}
