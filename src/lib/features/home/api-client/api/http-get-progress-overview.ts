import type { ProgressOverview } from '$home/types';
import { api } from '$lib/api-client/axios';

export async function httpGetProgressOverview(): Promise<ProgressOverview> {
	const response = await api.get<ProgressOverview>('/api/v1/progress/overview');

	return response.data;
}
