import type { SidepanelContext, SummaryTab } from '../contexts/sidepanel-context.svelte';

const SUMMARY_TABS = new Set<SummaryTab>(['practice', 'analysis', 'learning-tips']);

export type SavedSidepanelState = Pick<
	SidepanelContext,
	'isOpened' | 'summaryTab' | 'filterMessageOrder'
>;

export function readSavedSidepanel(saved: unknown): SavedSidepanelState {
	const record = (saved ?? {}) as Partial<SavedSidepanelState>;
	const summaryTab = record.summaryTab;

	return {
		isOpened: record.isOpened === true,
		summaryTab: summaryTab && SUMMARY_TABS.has(summaryTab) ? summaryTab : 'practice',
		filterMessageOrder:
			typeof record.filterMessageOrder === 'number' ? record.filterMessageOrder : null
	};
}
