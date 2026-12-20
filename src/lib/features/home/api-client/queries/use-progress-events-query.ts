import { createQuery } from '@tanstack/svelte-query';
import type { ActivityEventsResponse, GetProgressEventsParams } from '$home/types';
import { httpGetProgressEvents } from '../api/http-get-progress-events';
import { progressKeys } from '../keys';

export function createProgressEventsQuery(
	getLanguage: () => string,
	getParams: () => GetProgressEventsParams = () => ({})
) {
	return createQuery<ActivityEventsResponse>(() => {
		const params = getParams();

		return {
			queryKey: progressKeys.events(getLanguage(), params),
			queryFn: () => httpGetProgressEvents(params)
		};
	});
}
