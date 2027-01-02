import type { Query, QueryClient } from '@tanstack/query-core';

function isLanguageSwitchRelatedQuery(query: Query): boolean {
	const key = query.queryKey as readonly unknown[];
	const [root, second] = key;

	if (root === 'home' && second === 'progress') {
		return true;
	}

	if (root === 'words' && second === 'capture') {
		return true;
	}

	if (root === 'conversations') {
		return true;
	}

	if (root === 'ai-explainer' && second === 'explanations') {
		return true;
	}

	return false;
}

export function getLanguageSwitchQueryFetchCount(queryClient: QueryClient): number {
	return queryClient.isFetching({
		predicate: (query) => isLanguageSwitchRelatedQuery(query)
	});
}
