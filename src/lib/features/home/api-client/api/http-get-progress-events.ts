import type { ActivityEventsResponse, GetProgressEventsParams } from '$home/types';
import { api } from '$lib/api-client/axios';

export async function httpGetProgressEvents(
	params: GetProgressEventsParams
): Promise<ActivityEventsResponse> {
	const response = await api.get<ActivityEventsResponse>('/api/v1/progress/events', { params });

	return response.data;
}
