import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
import type { ProgressOverview } from '$home/types';
import { httpGetProgressOverview } from '../api/http-get-progress-overview';
import { progressKeys } from '../keys';

export function createProgressOverviewQuery() {
	return createQuery<ProgressOverview>(() => ({
		queryKey: progressKeys.overview(),
		queryFn: httpGetProgressOverview,
		placeholderData: keepPreviousData
	}));
}
