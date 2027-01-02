import type { QueryClient } from '@tanstack/svelte-query';
import type {
	SingleWordResponse,
	WordOverviewResponse,
	WordsPaginatedDataResponse
} from '$words/types';
import { wordCaptureKeys } from '../keys';
import { getWordBookmarked } from './normalize-word-list-item';
import { removeWordFromList } from './apply-optimistic-bookmark-toggle';

function findWordInCaches(
	queryClient: QueryClient,
	wordId: string
): SingleWordResponse | undefined {
	const detail = queryClient.getQueryData<SingleWordResponse>(wordCaptureKeys.detail(wordId));
	if (detail) {
		return detail;
	}

	for (const [, data] of queryClient.getQueriesData<WordsPaginatedDataResponse>({
		queryKey: wordCaptureKeys.all
	})) {
		const item = data?.data?.find((entry) => entry.id === wordId);
		if (item) {
			return item as SingleWordResponse;
		}
	}

	return undefined;
}

export function applyOptimisticWordDelete(queryClient: QueryClient, wordId: string) {
	const word = findWordInCaches(queryClient, wordId);
	const wasBookmarked = word ? getWordBookmarked(word) : false;
	let removedFromAnyList = false;

	queryClient.setQueriesData<WordsPaginatedDataResponse>(
		{ queryKey: wordCaptureKeys.lists() },
		(data) => {
			const next = removeWordFromList(data, wordId);
			if (next !== data && data?.data?.some((item) => item.id === wordId)) {
				removedFromAnyList = true;
			}

			return next;
		}
	);

	queryClient.setQueriesData<WordsPaginatedDataResponse>(
		{ queryKey: wordCaptureKeys.searches() },
		(data) => {
			const next = removeWordFromList(data, wordId);
			if (next !== data && data?.data?.some((item) => item.id === wordId)) {
				removedFromAnyList = true;
			}

			return next;
		}
	);

	queryClient.removeQueries({ queryKey: wordCaptureKeys.detail(wordId) });

	if (removedFromAnyList || word) {
		queryClient.setQueriesData<WordOverviewResponse>(
			{ queryKey: [...wordCaptureKeys.all, 'overview'] },
			(data) => {
				if (!data) {
					return data;
				}

				return {
					...data,
					total: Math.max(0, (data.total ?? 0) - 1),
					bookmarkedCount: wasBookmarked
						? Math.max(0, (data.bookmarkedCount ?? 0) - 1)
						: data.bookmarkedCount
				};
			}
		);
	}
}
