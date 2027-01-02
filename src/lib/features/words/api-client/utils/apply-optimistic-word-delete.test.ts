import { describe, expect, it } from 'vitest';
import { QueryClient } from '@tanstack/svelte-query';
import { wordCaptureKeys } from '../keys';
import { applyOptimisticWordDelete } from './apply-optimistic-word-delete';

describe('applyOptimisticWordDelete', () => {
	it('removes the word from list and search caches and decrements overview totals', () => {
		const queryClient = new QueryClient();
		const listKey = wordCaptureKeys.list({ language: 'ENGLISH', page: 0, perPage: 50 });
		const overviewKey = wordCaptureKeys.overview({ language: 'ENGLISH' });

		queryClient.setQueryData(listKey, {
			data: [
				{ id: 'word-1', sourceWord: 'alpha', bookmarked: true, isBookmarked: true },
				{ id: 'word-2', sourceWord: 'beta', bookmarked: false, isBookmarked: false }
			],
			pagination: { totalResults: 2, resultsOnCurrentPage: 2 }
		});
		queryClient.setQueryData(overviewKey, { total: 2, bookmarkedCount: 1 });

		applyOptimisticWordDelete(queryClient, 'word-1');

		const list = queryClient.getQueryData<{
			data?: Array<{ id?: string }>;
			pagination?: { totalResults?: number };
		}>(listKey);
		expect(list?.data?.map((item) => item.id)).toEqual(['word-2']);
		expect(list?.pagination?.totalResults).toBe(1);

		const overview = queryClient.getQueryData<{ total?: number; bookmarkedCount?: number }>(
			overviewKey
		);
		expect(overview?.total).toBe(1);
		expect(overview?.bookmarkedCount).toBe(0);

		expect(queryClient.getQueryData(wordCaptureKeys.detail('word-1'))).toBeUndefined();
	});
});
