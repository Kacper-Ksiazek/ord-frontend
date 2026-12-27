import type { StartGameRequest, StartedCrosswordGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostStartCrosswordGame(
	body: StartGameRequest
): Promise<StartedCrosswordGame> {
	const response = await api.post<StartedCrosswordGame>('/api/v1/games/crossword/start', body);

	return response.data;
}
