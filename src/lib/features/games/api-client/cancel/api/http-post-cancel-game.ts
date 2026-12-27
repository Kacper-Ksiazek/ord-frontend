import type { CancelGameRequest } from '$games/types';
import { api } from '$lib/api-client/axios';

export async function httpPostCancelGame(gameId: string, body: CancelGameRequest): Promise<void> {
	await api.post(`/api/v1/games/cancel/${gameId}`, body);
}
