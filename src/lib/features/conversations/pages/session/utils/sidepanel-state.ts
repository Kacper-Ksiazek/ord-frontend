import type { SidepanelContext, SummaryTab } from '../contexts/sidepanel-context.svelte';

const SUMMARY_TABS = new Set<SummaryTab>(['practice', 'analysis', 'learning-tips']);

export type SavedSidepanelState = Pick<
	SidepanelContext,
	'isOpened' | 'summaryTab' | 'filterMessageOrder' | 'filterMessageOrderForTab'
>;

export function readSavedSidepanel(saved: unknown): SavedSidepanelState {
	const record = (saved ?? {}) as Partial<SavedSidepanelState>;
	const summaryTab = record.summaryTab;

	const filterMessageOrder =
		typeof record.filterMessageOrder === 'number' ? record.filterMessageOrder : null;
	const savedFilterTab = record.filterMessageOrderForTab;
	const filterMessageOrderForTab =
		typeof savedFilterTab === 'string' &&
		SUMMARY_TABS.has(savedFilterTab) &&
		savedFilterTab !== 'practice'
			? savedFilterTab
			: filterMessageOrder != null && summaryTab && summaryTab !== 'practice'
				? summaryTab
				: null;

	return {
		isOpened: record.isOpened === true,
		summaryTab: summaryTab && SUMMARY_TABS.has(summaryTab) ? summaryTab : 'practice',
		filterMessageOrder,
		filterMessageOrderForTab
	};
}
