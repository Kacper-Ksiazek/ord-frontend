import type { FinishCrosswordGameRequest, FinishedCrosswordGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostFinishCrosswordGame(
	body: FinishCrosswordGameRequest
): Promise<FinishedCrosswordGame> {
	const response = await api.post<FinishedCrosswordGame>('/api/v1/games/crossword/finish', body);

	return response.data;
}
