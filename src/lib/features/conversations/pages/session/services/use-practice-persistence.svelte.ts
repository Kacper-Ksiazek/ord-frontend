import { getIdbCacheValue, setIdbCacheValue } from '$lib/utils/idb-cache';
import { getConversationContext } from '../contexts/conversation-context.svelte';
import { getPracticeContext, type PracticeContext } from '../contexts/practice-context.svelte';

const PRACTICE_TTL_MS = 365 * 24 * 60 * 60 * 1000;

/** Keeps practice progress in this browser (IndexedDB), so a page reload does not lose it. */
export function usePracticePersistence() {
	const practice = getPracticeContext();
	const cacheKey = `conversations:practice:${getConversationContext().id}`;

	let isRestored = $state(false);

	void getIdbCacheValue<PracticeContext>(cacheKey).then((saved) => {
		const isUntouched = practice.activeId === null && practice.doneIds.length === 0;
		if (saved && isUntouched) Object.assign(practice, saved);

		isRestored = true;
	});

	$effect(() => {
		const progress = $state.snapshot(practice);

		if (isRestored) void setIdbCacheValue(cacheKey, progress, PRACTICE_TTL_MS);
	});
}
