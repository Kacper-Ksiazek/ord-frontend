import { getIdbCacheValue, setIdbCacheValue } from '$lib/utils/idb-cache';
import { getConversationContext } from '../contexts/conversation-context.svelte';
import { getSidepanelContext } from '../contexts/sidepanel-context.svelte';
import { readSavedSidepanel } from '../utils/sidepanel-state';

const SIDEPANEL_TTL_MS = 365 * 24 * 60 * 60 * 1000;

/** Keeps summary panel open/closed state in this browser (IndexedDB), so a reload does not reset it. */
export function useSidepanelPersistence() {
	const sidepanel = getSidepanelContext();
	const cacheKey = `conversations:sidepanel:${getConversationContext().id}`;

	void getIdbCacheValue<unknown>(cacheKey).then((saved) => {
		if (saved) Object.assign(sidepanel, readSavedSidepanel(saved));

		sidepanel.isRestored = true;
	});

	$effect(() => {
		const { isRestored, scrollToMessageIndex: _scroll, ...uiState } = $state.snapshot(sidepanel);

		if (isRestored) void setIdbCacheValue(cacheKey, uiState, SIDEPANEL_TTL_MS);
	});
}
