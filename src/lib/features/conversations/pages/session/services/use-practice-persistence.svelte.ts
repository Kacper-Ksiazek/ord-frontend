import { getIdbCacheValue, setIdbCacheValue } from '$lib/utils/idb-cache';
import { getConversationContext } from '../contexts/conversation-context.svelte';
import { getPracticeContext } from '../contexts/practice-context.svelte';
import { readSavedPractice } from '../utils/practice-round';

const PRACTICE_TTL_MS = 365 * 24 * 60 * 60 * 1000;

/** Keeps practice progress in this browser (IndexedDB), so a page reload does not lose it. */
export function usePracticePersistence() {
	const practice = getPracticeContext();
	const cacheKey = `conversations:practice:${getConversationContext().id}`;

	let isRestored = $state(false);

	void getIdbCacheValue<unknown>(cacheKey).then((saved) => {
		if (saved && !practice.round) Object.assign(practice, readSavedPractice(saved));

		isRestored = true;
	});

	$effect(() => {
		const progress = $state.snapshot(practice);

		if (isRestored) void setIdbCacheValue(cacheKey, progress, PRACTICE_TTL_MS);
	});
}
