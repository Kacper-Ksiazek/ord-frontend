import { createQuery } from '@tanstack/svelte-query';
import type { ProgressOverview } from '$home/types';
import { httpGetProgressOverview } from '../api/http-get-progress-overview';
import { progressKeys } from '../keys';

/** The API scopes progress to the user's selected language, so it is part of the cache key. */
export function createProgressOverviewQuery(getLanguage: () => string) {
	return createQuery<ProgressOverview>(() => ({
		queryKey: progressKeys.overview(getLanguage()),
		queryFn: httpGetProgressOverview
	}));
}
