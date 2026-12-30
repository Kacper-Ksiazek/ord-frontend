import type { FinishSentencesWritingGameRequest, FinishedSentencesWritingGame } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostFinishSentencesWritingGame(
	body: FinishSentencesWritingGameRequest
): Promise<FinishedSentencesWritingGame> {
	const response = await api.post<FinishedSentencesWritingGame>(
		'/api/v1/games/sentences-writing/finish',
		body
	);

	return response.data;
}
